import express from "express";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import path from "path";
import { fileURLToPath } from "url";
// import { protect } from "./middleware/authMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
const app = express(); //create the app object 
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(helmet());//app.use to register middleware
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//----this will show the routes pipeline on terminal
// app.use((req, res, next) => {
//     console.log(req.method, req.url);
//     next();
// });
//---------------------------------------------------
 app.use("/api/auth", authRoutes); //this means url starting with the /api/auth goes to the authRoutes like here the below the /login path becomes the /api/auth/login . the prefix is added here  
app.use("/api/tasks", taskRoutes);
// app.set("view engine", "ejs");//this tell we are using ejs as viewing engine and we are rendering our html page dynamicaelly
// app.set("views",path.join(__dirname, "../views"));
// app.use(express.static(path.join(__dirname, "../public"))); //css request would be handled there 
app.use("/avatars",express.static(path.join(__dirname, "../uploads/avatars")));
app.use("/api/profile", profileRoutes);
// app.get("/", (req, res) => {
//     res.render("home");
// });//app.get contains the route 
// app.get("/profile", protect, (req, res) => {
//     res.render("profile/profile", {
//         user: req.user
//     });
// });
// app.get("/login", (req, res) => {
//     res.render("auth/login");
// });
// app.get("/forgot-password", (req, res) => {
//     res.render("auth/forgotPassword");
// });
// app.get("/register", (req, res) => {
//     res.render("auth/register");
// });
// app.get("/verify-otp", (req, res) => {
//     res.render("auth/verifyOtp");
// });
// app.get("/dashboard", protect, (req, res) => { //protect is authentication middleware 
//     res.render("dashboard/dashboard", {
//         user: req.user
//     });
// });
// app.get("/tasks/create", protect, (req, res) => {
//     res.render("tasks/createTask");
// });
// app.get("/tasks/:id/edit", protect, (req, res) => {
//     res.render("tasks/editTask");
// });
export default app;
