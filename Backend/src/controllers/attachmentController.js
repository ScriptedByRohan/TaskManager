import Task from "../models/Task.js";
import fs from "fs/promises";
import path from "path";
export const downloadAttachment = async (req, res) => {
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

        const attachment = task.attachments.id(req.params.attachmentId);

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: "Attachment not found"
            });
        }

        const filePath = path.resolve(attachment.path);
        const uploadDir = path.resolve("uploads");

        if (!filePath.startsWith(uploadDir + path.sep)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file path"
            });
        }

        res.download(filePath, attachment.originalName);

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Download failed"
        });
    }
};

export const deleteAttachment = async (req, res) => {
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

        const attachment = task.attachments.id(req.params.attachmentId);

        if (!attachment) {
            return res.status(404).json({
                success: false,
                message: "Attachment not found"
            });
        }

        const filePath = path.resolve(attachment.path);
        const uploadDir = path.resolve("uploads");

        if (!filePath.startsWith(uploadDir + path.sep)) {
            return res.status(400).json({
                success: false,
                message: "Invalid file path"
            });
        }

        await fs.unlink(filePath).catch(() => {}); 
        attachment.deleteOne();
        await task.save();

        res.status(200).json({
            success: true,
            message: "Attachment deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Attachment deletion failed"
        });
    }
};
