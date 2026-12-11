import upload from "../config/multer.js";
import Task from "../models/Task.js";

export const checkTaskOwnership = async (req, res, next) => {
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

        next();

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: "Invalid task ID"
        });
    }
};

export const uploadTaskFiles = upload.array("attachments", 5);