import User from "../models/User.js";
import fs from "fs/promises";
import path from "path";

const avatarDirectory = path.resolve("uploads/avatars");

const deleteAvatarFile = async (avatarPath) => {
    if (!avatarPath || !avatarPath.startsWith("/avatars/")) {
        return;
    }

    const filename = path.basename(avatarPath);
    const filePath = path.join(avatarDirectory, filename);

    await fs.unlink(filePath).catch(error => {
        if (error.code !== "ENOENT") {
            throw error;
        }
    });
};


// GET PROFILE
export const getProfile = async (req, res) => {
    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            dateOfBirth: req.user.dateOfBirth,
            avatar: req.user.avatar,
            isVerified: req.user.isVerified
        }
    });
};


// UPDATE PROFILE DETAILS
export const updateProfile = async (req, res) => {
    try {
        const { name, dateOfBirth } = req.body;

        if (name !== undefined) {
            if (
                typeof name !== "string" ||
                name.trim().length < 2 ||
                name.trim().length > 50
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be between 2 and 50 characters"
                });
            }

            req.user.name = name.trim();
        }

        if (dateOfBirth !== undefined) {
            const date = new Date(dateOfBirth);

            if (dateOfBirth && isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid date of birth"
                });
            }

            req.user.dateOfBirth = dateOfBirth ? date : null;
        }

        await req.user.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: {
                name: req.user.name,
                email: req.user.email,
                dateOfBirth: req.user.dateOfBirth,
                avatar: req.user.avatar
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update profile"
        });
    }
};


// UPLOAD / REPLACE AVATAR
export const uploadAvatar = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            success: false,
            message: "Please select an image"
        });
    }

    const oldAvatar = req.user.avatar;

    try {
        req.user.avatar = `/avatars/${req.file.filename}`;

        await req.user.save();

        if (oldAvatar) {
            await deleteAvatarFile(oldAvatar).catch(() => {});
        }

        res.status(200).json({
            success: true,
            message: "Avatar uploaded successfully",
            avatar: req.user.avatar
        });

    } catch (error) {
        await fs.unlink(req.file.path).catch(() => {});

        res.status(500).json({
            success: false,
            message: "Failed to upload avatar"
        });
    }
};


// REMOVE AVATAR
export const removeAvatar = async (req, res) => {
    try {
        const oldAvatar = req.user.avatar;

        req.user.avatar = null;

        await req.user.save();

        if (oldAvatar) {
            await deleteAvatarFile(oldAvatar).catch(() => {});
        }

        res.status(200).json({
            success: true,
            message: "Avatar removed successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove avatar"
        });
    }
};