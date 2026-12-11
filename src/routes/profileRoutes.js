import express from "express";

import {
    getProfile,
    updateProfile,
    uploadAvatar,
    removeAvatar
} from "../controllers/profileController.js";

import { protect } from "../middleware/authMiddleware.js";
import { uploadAvatar as avatarUpload } from "../config/multer.js";

const router = express.Router();

router.use(protect);

router.get("/", getProfile);

router.patch("/", updateProfile);

router.post("/avatar", avatarUpload, uploadAvatar);

router.delete("/avatar", removeAvatar);

export default router;