import jwt from "jsonwebtoken"; 
import crypto from "crypto";
import User from "../models/User.js";
import { sendVerificationEmail,sendPasswordResetEmail } from "../service/emailService.js";
import { OTP_EXPIRY_MINUTES } from "../config/constants.js";

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check whether user already exists
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Generate six-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP before storing
        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // Create user
        const user = new User({
            name,
            email,
            password,
            verificationCodeHash: otpHash,
            verificationCodeExpires: Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000 
        });

        await user.save();

        // Send OTP to user's email
        await user.save();

        // Send OTP to user's email
        try {
            await sendVerificationEmail(email, otp);
        } catch (emailError) {
            await User.deleteOne({ _id: user._id });
            throw emailError;
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful. Check your email for verification."
        });

    } catch (error) {

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};
export const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+verificationCodeHash +verificationCodeExpires");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                success: false,
                message: "Account already verified"
            });
        }

        if (
            !user.verificationCodeHash ||
            !user.verificationCodeExpires ||
            user.verificationCodeExpires < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "OTP expired. Request a new OTP."
            });
        }

        const submittedHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const storedBuffer = Buffer.from(user.verificationCodeHash, "hex");
        const submittedBuffer = Buffer.from(submittedHash, "hex");

        if (!crypto.timingSafeEqual(storedBuffer, submittedBuffer)) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        user.isVerified = true;

        // Remove OTP after successful verification
        user.verificationCodeHash = undefined;
        user.verificationCodeExpires = undefined;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now log in."
        });

    } catch (error) {
        console.error("OTP verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Verification failed"
        });
    }
};
export const resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        // Generic response avoids revealing account existence
        const response = {
            success: true,
            message: "If an unverified account exists, a new OTP will be sent."
        };

        if (!user || user.isVerified) {
            return res.status(200).json(response);
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.verificationCodeHash = otpHash;
        user.verificationCodeExpires = Date.now() +     OTP_EXPIRY_MINUTES * 60 * 1000;

        await user.save();

        await sendVerificationEmail(user.email, otp);

        return res.status(200).json(response);

    } catch (error) {
        console.error("Resend OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to resend OTP"
        });
    }
};
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user and explicitly retrieve hidden password
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Check email verification
        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email first"
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        // Store JWT in HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: false, // Change to true when deployed with HTTPS
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000,
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};
export const logoutUser = (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        success: true,
        message: "Logged out successfully"
    });
};
// Request password reset OTP
export const forgotPassword = async (req, res) => {
    try {
        const email = req.body.email?.toLowerCase().trim();

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }

        const user = await User.findOne({ email });

        // Generic response prevents revealing whether an account exists
        const response = {
            success: true,
            message: "If a verified account exists, a password reset OTP will be sent."
        };

        if (!user || !user.isVerified) {
            return res.status(200).json(response);
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        user.resetPasswordOtpHash = otpHash;
        user.resetPasswordOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
        user.resetPasswordVerifiedUntil = undefined;

        await user.save();

        try {
            await sendPasswordResetEmail(email, otp);
        } catch (emailError) {
            user.resetPasswordOtpHash = undefined;
            user.resetPasswordOtpExpires = undefined;
            await user.save();
            throw emailError;
        }

        return res.status(200).json(response);

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process password reset request"
        });
    }
};


// Verify password reset OTP
export const verifyResetOTP = async (req, res) => {
    try {
        const email = req.body.email?.toLowerCase().trim();
        const { otp } = req.body;

        if (!email || !/^\d{6}$/.test(otp || "")) {
            return res.status(400).json({
                success: false,
                message: "Valid email and six-digit OTP are required"
            });
        }

        const user = await User.findOne({ email }).select(
            "+resetPasswordOtpHash +resetPasswordOtpExpires"
        );

        if (!user || !user.resetPasswordOtpHash ||
            !user.resetPasswordOtpExpires ||
            user.resetPasswordOtpExpires < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        const submittedHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const storedBuffer = Buffer.from(user.resetPasswordOtpHash, "hex");
        const submittedBuffer = Buffer.from(submittedHash, "hex");

        if (
            storedBuffer.length !== submittedBuffer.length ||
            !crypto.timingSafeEqual(storedBuffer, submittedBuffer)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        // OTP is now consumed. Allow password reset for 10 minutes.
        user.resetPasswordOtpHash = undefined;
        user.resetPasswordOtpExpires = undefined;
        user.resetPasswordVerifiedUntil = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        return res.status(200).json({
            success: true,
            message: "OTP verified. You can now reset your password."
        });

    } catch (error) {
        console.error("Reset OTP verification error:", error);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
};


// Set new password
export const resetPassword = async (req, res) => {
    try {
        const email = req.body.email?.toLowerCase().trim();
        const { password, confirmPassword } = req.body;

        if (!email || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        const user = await User.findOne({ email }).select(
            "+password +resetPasswordVerifiedUntil"
        );

        if (
            !user ||
            !user.resetPasswordVerifiedUntil ||
            user.resetPasswordVerifiedUntil < Date.now()
        ) {
            return res.status(400).json({
                success: false,
                message: "Password reset session expired. Please request a new OTP."
            });
        }

        user.password = password;

        // Clear reset authorization after use
        user.resetPasswordVerifiedUntil = undefined;

        // The User model's pre-save hook hashes the new password.
        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please log in with your new password."
        });

    } catch (error) {
        console.error("Password reset error:", error);

        return res.status(500).json({
            success: false,
            message: "Password reset failed"
        });
    }
};



