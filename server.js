//server.js is used to start evrything 

import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import app from "./src/app.js";
import { startTaskReminderService } from "./src/service/taskReminderService.js";

dotenv.config();
app.use(cookieParser());
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        startTaskReminderService(); // Start the task reminder service
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
