import nodemailer from "nodemailer";
import { OTP_EXPIRY_MINUTES } from "../config/constants.js";
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
export const sendVerificationEmail = async (email, otp) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Verify Your Task Manager Account",

        html: `
            <h2>Welcome to Task Manager!</h2>

            <p>Your email verification code is:</p>

            <h1>${otp}</h1>

        <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
            <p>If you did not request this, ignore this email.</p>
        `
    });
};
export const sendPasswordResetEmail = async (email, otp) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Task Manager - Password Reset",

        html: `
            <h2>Password Reset Request</h2>

            <p>Your password reset OTP is:</p>

            <h1>${otp}</h1>

            <p>This code expires in 10 minutes.</p>

            <p>If you did not request this, ignore this email.</p>
        `
    });
};

export const sendTaskReminder = async (email, task) => {
    await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Task Reminder: ${task.title}`,
        text: `Hello,

Your task "${task.title}" is approaching its deadline.

Deadline: ${new Date(task.dueAt).toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata"
        })}

Please complete your task on time.

Task Manager`
    });
};

export default transporter;
