import cron from "node-cron";
import Task from "../models/Task.js";
import { sendTaskReminder } from "./emailService.js";
import { REMINDER_WINDOW_MINUTES } from "../config/constants.js";
const checkTaskReminders = async () => {
    try {
        const now = new Date();
        const oneHourLater = new Date(now.getTime() + REMINDER_WINDOW_MINUTES * 60 * 1000); //5 minutes later

        const tasks = await Task.find({
            status: { $ne: "completed" },
            reminderSent: false,
            dueAt: {
                $gt: now,
                $lte: oneHourLater
            }
        }).populate("user", "email");
        for (const task of tasks) {
            if (!task.user?.email) continue;

            // Claim the reminder so it cannot be sent twice.
            const claimedTask = await Task.findOneAndUpdate(
                {
                    _id: task._id,
                    reminderSent: false,
                    status: { $ne: "completed" }
                },
                {
                    reminderSent: true
                },
                { new: true }
            );

            if (!claimedTask) continue;

            try {
                await sendTaskReminder(task.user.email, task);
                console.log(`Reminder sent for: ${task.title}`);
            } catch (emailError) {
                await Task.updateOne(
                    { _id: task._id },
                    { $set: { reminderSent: false } }
                );

                console.log("Reminder email failed:", emailError.message);
            }
        }
    } catch (error) {
        console.log("Reminder service error:", error.message);
    }
};

export const startTaskReminderService = () => {
    cron.schedule("* * * * *", checkTaskReminders);
    console.log("Task reminder service started");
};
