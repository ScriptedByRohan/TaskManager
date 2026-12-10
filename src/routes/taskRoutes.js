
import express from "express";

import {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    completeTask,
    getTaskStats,
    filterTasks,
    uploadTaskAttachments
} from "../controllers/taskController.js";
import { uploadTaskFiles} from "../middleware/uploadMiddleware.js";
import { protect } from "../middleware/authMiddleware.js";
import {
    downloadAttachment,
    deleteAttachment
} from "../controllers/attachmentController.js";

const router = express.Router();

router.use(protect);

router.post("/", createTask);
router.get("/", getTasks);
router.patch("/:id", updateTask);
router.patch("/:id/complete", completeTask);
router.delete("/:id", deleteTask);
router.get("/stats", getTaskStats);
// Add filterTasks to the controller imports
router.get("/filter", filterTasks);

router.post("/:id/attachments", uploadTaskFiles, uploadTaskAttachments);
router.get("/:id/attachments/:attachmentId", downloadAttachment);
router.delete("/:id/attachments/:attachmentId", deleteAttachment);

export default router;
