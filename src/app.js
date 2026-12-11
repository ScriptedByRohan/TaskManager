import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { protect } from "./middleware/authMiddleware.js";
const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.set("view engine", "ejs");
app.set(
    "views",
    path.join(__dirname, "../views")
);
app.use(express.static(path.join(__dirname, "../public")));
app.use(
    "/avatars",
    express.static(path.join(__dirname, "../uploads/avatars"))
);
app.use("/api/profile", profileRoutes);
app.get("/", (req, res) => {
    res.render("home");
});
app.get("/profile", protect, (req, res) => {
    res.render("profile/profile", {
        user: req.user
    });
});
app.get("/login", (req, res) => {
    res.render("auth/login");
});
app.get("/forgot-password", (req, res) => {
    res.render("auth/forgotPassword");
});
app.get("/register", (req, res) => {
    res.render("auth/register");
});
app.get("/verify-otp", (req, res) => {
    res.render("auth/verifyOtp");
});
app.get("/dashboard", protect, (req, res) => {
    res.render("dashboard/dashboard", {
        user: req.user
    });
});
app.get("/tasks/create", protect, (req, res) => {
    res.render("tasks/createTask");
});
app.get("/tasks/:id/edit", protect, (req, res) => {
    res.render("tasks/editTask");
});
export default app;
