import Task from "../models/Task.js";
import fs from "fs/promises";
import path from "path";
const uploadDir = path.resolve("uploads");

const deleteFiles = async (attachments = []) => {
    for (const attachment of attachments) {
        const filePath = path.resolve(attachment.path);
        if (!filePath.startsWith(uploadDir + path.sep)) continue;
        await fs.unlink(filePath).catch(() => {});
    }
};
//the issue was that if the user gave some random priority rather than the low , medium , high this will throw an server error not user error so to handle that we do this . this overcomes the frontend bypassing validation 

const handleError = (res, error, fallbackMessage) => {
    console.error(error);

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: Object.values(error.errors)[0].message
        });
    }

    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "A task with this deadline and priority already exists"
        });
    }

    return res.status(500).json({
        success: false,
        message: fallbackMessage
    });
};
//this adds extra time related information
const addTaskTimeInfo = (task) => {
    const remainingMs = new Date(task.dueAt).getTime() - Date.now();//new Date().getTime() convert the deadline into milliseconds , Date.now() gets the current time in millisec subtract current time from deadline
    return {
        ...task.toObject(),
        remainingMs: Math.max(remainingMs, 0), //tasK.toObject() converts the mongoose doc into a normal js object., ... is spread operator spread prop to new object
        isOverdue: remainingMs < 0 && task.status !== "completed"
    };
};


// CREATE TASK
export const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueAt } = req.body;

        if (!title || !dueAt) {
            return res.status(400).json({
                success: false,
                message: "Title and deadline are required"
            });
        }

        const deadline = new Date(dueAt);

        if (isNaN(deadline.getTime()) || deadline <= new Date()) {//here deadline is reject if it was in past
            return res.status(400).json({
                success: false,
                message: "Deadline must be a valid future date"
            });
        }

        const task = await Task.create({
            user: req.user._id,
            title,
            description,
            priority,
            dueAt: deadline
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });

    } catch (error) {
    return handleError(res, error, "Failed to create task");
}
};

// GET ALL USER TASKS
export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            user: req.user._id
        }).sort({ dueAt: 1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    }catch (error) {
    return handleError(res, error, "Failed to get task");
}
};


export const updateTask = async (req, res) => {
    try {
        const { title, description, priority, status, dueAt } = req.body;

        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (priority !== undefined) task.priority = priority;
        if (status !== undefined) task.status = status;

        if (dueAt !== undefined) {
            const deadline = new Date(dueAt);

            if (isNaN(deadline.getTime()) || deadline <= new Date()) {
                return res.status(400).json({
                    success: false,
                    message: "Deadline must be a valid future date"
                });
            }

            task.dueAt = deadline;
        }

        if (task.isModified("status") && task.status === "completed") {
            task.reminderSent = true;
        }

        if (task.isModified("dueAt")) {
            task.reminderSent = false;
        }

        await task.save();

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });

    }catch (error) {
    return handleError(res, error, "Failed to update task ");
}

    
};


export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }
        await deleteFiles(task.attachments);
        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    }catch (error) {
    return handleError(res, error, "Failed to delete task");
}
};


export const completeTask = async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                user: req.user._id
            },
            {
                status: "completed",
                reminderSent: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task completed successfully",
            task
        });

    }catch (error) {
    return handleError(res, error, "Failed to complete task");
}
};


export const getTaskStats = async (req, res) => {
    try {
        const userId = req.user._id;
        const now = new Date();

        const [total, pending, inProgress, completed, overdue] =
            await Promise.all([
                Task.countDocuments({ user: userId }),

                Task.countDocuments({
                    user: userId,
                    status: "pending"
                }),

                Task.countDocuments({
                    user: userId,
                    status: "in-progress"
                }),

                Task.countDocuments({
                    user: userId,
                    status: "completed"
                }),

                Task.countDocuments({
                    user: userId,
                    status: { $ne: "completed" }, //ne is not equal these are the Mongodb operators 
                    dueAt: { $lt: now }
                })
            ]);

        res.status(200).json({
            success: true,
            stats: {
                total,
                pending,
                inProgress,
                completed,
                overdue
            }
        });

    } catch (error) {
    return handleError(res, error, "Failed to get task");
}
};


export const filterTasks = async (req, res) => {
    try {
        const { status, priority, search, sort} = req.query;
        const filter = {
            user: req.user._id
        };

        if (status) {
            if (!["pending", "in-progress", "completed"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid status"
                });
            }

            filter.status = status;
        }

        if (priority) {
            if (!["low", "medium", "high"].includes (priority)) {//.includes checks wether an array or string contains a particular value or not 
                return res.status(400).json({
                    success: false,
                    message: "Invalid priority"
                });
            }

            filter.priority = priority;
        }

        if (typeof search === "string" && search.trim()) {
            const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            filter.title = {
                $regex: escaped,
                $options: "i"
            };
        }

        const tasks = sortTasks(
            await Task.find(filter),
            sort
       );  
        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
    return handleError(res, error, "Failed to filter task");
}
};


export const uploadTaskAttachments = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                success: false,
                message: "No files uploaded"
            });
        }

        const attachments = req.files.map(file => ({
            filename: file.filename,
            originalName: file.originalname,
            path: file.path,
            mimetype: file.mimetype,
            size: file.size
        }));

        task.attachments.push(...attachments);
        await task.save();

        res.status(200).json({
            success: true,
            message: "Attachments uploaded successfully",
            attachments: task.attachments
        });

    }catch (error) {
    return handleError(res, error, "Failed to upload attachment to the task");
}
};

// GET SINGLE TASK
export const getTaskById = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            task
        });

    }catch (error) {
    return handleError(res, error, "Failed to fetch task");
}
};
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

const sortTasks = (tasks, sortBy = "deadline") =>
    tasks.sort((a, b) => {
        // completed tasks always go to the bottom
        const aDone = a.status === "completed";
        const bDone = b.status === "completed";
        if (aDone !== bDone) return aDone ? 1 : -1;

        const byDeadline = a.dueAt - b.dueAt;
        const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];

        return sortBy === "priority"
            ? byPriority || byDeadline
            : byDeadline || byPriority;
    });