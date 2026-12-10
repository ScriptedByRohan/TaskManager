import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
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
app.use("/api/profile", profileRoutes);
app.get("/", (req, res) => {
    res.render("home");
});
export default app;
