import Task from "../models/Task.js";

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
        if (error.code === 11000) {//this is the duplicate key error for mongo DB
            return res.status(409).json({
                success: false,
                message: "A task with this deadline and priority already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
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

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        });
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

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A task with this deadline and priority already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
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

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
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

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to complete task"
        });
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
                    status: { $ne: "completed" },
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
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard statistics"
        });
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
            if (!["low", "medium", "high"].includes(priority)) {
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
        res.status(500).json({
            success: false,
            message: "Failed to filter tasks"
        });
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

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Attachment upload failed"
        });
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

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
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