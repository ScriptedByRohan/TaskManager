//Here we are just wiring there are no logics here
import express from "express";
import {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    completeTask,
    getTaskStats,
    filterTasks,
    uploadTaskAttachments,
    getTaskById
} from "../controllers/taskController.js";
import { uploadTaskFiles,checkTaskOwnership} from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import {
    downloadAttachment,
    deleteAttachment
} from "../controllers/attachmentController.js";

const router = express.Router();//this creates a sperate routing system(mini-router) inside express. 

router.use(protect);
router.param("id", (req, res, next, id) => {
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
        return res.status(400).json({ success: false, message: "Invalid task ID" });
    }
    next();
});
// Static routes first
router.get("/stats", getTaskStats);
router.get("/filter", filterTasks);

// General task routes
router.post("/", createTask);
router.get("/", getTasks);

// Routes containing task IDs
router.get("/:id", getTaskById);
router.patch("/:id", updateTask);
router.patch("/:id/complete", completeTask);
router.delete("/:id", deleteTask);

// Attachment routes
router.post("/:id/attachments", 
    checkTaskOwnership, uploadTaskFiles, uploadTaskAttachments);
router.get("/:id/attachments/:attachmentId", downloadAttachment);
router.delete("/:id/attachments/:attachmentId", deleteAttachment);

export default router;