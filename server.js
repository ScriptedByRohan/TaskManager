//server.js is used to start evrything 
import cookieParser from "cookie-parser"; 
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import app from "./src/app.js"; //import our configured express application
import { startTaskReminderService } from "./src/service/taskReminderService.js"; //this is the background service
dotenv.config();
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();//waits for mongoDB connection if it fails, the app exits
        startTaskReminderService(); // Start the task reminder service which is cron job
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1); //1 means stop the program when somethign went wrong 0 means success
    }
};

startServer();
