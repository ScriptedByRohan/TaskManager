import express from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";
import {
    loginUser,
    logoutUser,
    verifyOTP,
    resendOTP,
    registerUser,
    forgotPassword,
    verifyResetOTP,
    resetPassword
} from "../controllers/authController.js";import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validate.js";

const router = express.Router();
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
});
router.post("/register",registerLimiter,
    [
        body("name")
            .trim()
            .isLength({ min: 2, max: 50 })
            .withMessage("Name must contain 2-50 characters"),

        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email"),

        body("password")
            .isLength({ min: 8 })
            .withMessage("Password must contain at least 8 characters")
    ],

    validateRequest,
    registerUser
);
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
});
const resendLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false
});

// VERIFY OTP
router.post("/verify-otp",otpLimiter,
    [
        body("email").isEmail().withMessage("Valid email required"),
        body("otp")
            .trim()
            .isLength({ min: 6, max: 6 })
            .isNumeric()
            .withMessage("Enter a valid six-digit OTP")
    ],
    validateRequest,
    verifyOTP
);
// RESEND OTP
router.post("/resend-otp",resendLimiter,
    [
        body("email").isEmail().withMessage("Valid email required")
    ],
    validateRequest,
    resendOTP
);
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
});
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 3,
    standardHeaders: true,
    legacyHeaders: false
});

const resetOtpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
});

const resetPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false
});
// LOGIN
router.post("/login",loginLimiter,
    [
        body("email")
            .isEmail()
            .withMessage("Enter a valid email"),

        body("password")
            .notEmpty()
            .withMessage("Password is required")
    ],
    validateRequest,
    loginUser
);
// FORGOT PASSWORD - SEND OTP
router.post(
    "/forgot-password",
    forgotPasswordLimiter,
    [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email")
    ],
    validateRequest,
    forgotPassword
);

// VERIFY PASSWORD RESET OTP
router.post(
    "/verify-reset-otp",
    resetOtpLimiter,
    [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email"),

        body("otp")
            .trim()
            .isLength({ min: 6, max: 6 })
            .isNumeric()
            .withMessage("Enter a valid six-digit OTP")
    ],
    validateRequest,
    verifyResetOTP
);

// RESET PASSWORD
router.post(
    "/reset-password",
    resetPasswordLimiter,
    [
        body("email")
            .trim()
            .isEmail()
            .withMessage("Enter a valid email"),

        body("password")
            .isLength({ min: 8 })
            .withMessage("Password must contain at least 8 characters"),

        body("confirmPassword")
            .notEmpty()
            .withMessage("Confirm your password")
    ],
    validateRequest,
    resetPassword
);
// LOGOUT
router.post("/logout", logoutUser);
// CHECK AUTHENTICATED USER
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            isVerified: req.user.isVerified
        }
    });
});

export default router;
