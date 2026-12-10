import User from "../models/User.js";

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

export const updateProfile = async (req, res) => {
    try {
        const { name, dateOfBirth, avatar } = req.body;

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 50) {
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

        if (avatar !== undefined) {
            if (!["male", "female"].includes(avatar)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid avatar selection"
                });
            }

            req.user.avatar = avatar;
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
