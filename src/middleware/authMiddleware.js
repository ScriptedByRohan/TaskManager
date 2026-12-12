//this is the gaurd
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
    try {
        const token = req.cookies.token; //exists because cookie parser ran earlier in app.js

        if (!token) {
            if (req.originalUrl.startsWith("/api/")) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required"
                });
            }

            return res.redirect("/login");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.userId);

        if (!user || !user.isVerified) {
            if (req.originalUrl.startsWith("/api/")) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid or inactive account"
                });
            }

            return res.redirect("/login");
        }
        //store authenticated user info into the req
        req.user = user;//req is the one object that travels through the whole chain, so you can attach things to it, evry controller after protect can simply user req.user
        next();

    } catch (error) {
        if (req.originalUrl.startsWith("/api/")) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        return res.redirect("/login");
    }
};
