import mongoose from "mongoose";
const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User",
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100
    },

    description: {
        type: String,
        trim: true,
        maxlength: 1000,
        default: ""
    },

    priority: {
        type: String,
        enum: ["low", "medium", "high"],
        default: "medium",
        required: true
    },

    status: {
        type: String,
        enum: ["pending", "in-progress", "completed"],
        default: "pending"
    },

    dueAt: {
        type: Date,
        required: true
    },

    reminderSent: {
        type: Boolean,
        default: false
    },

    attachments: [{
        filename: String,
        originalName: String,
        path: String,
        mimetype: String,
        size: Number
    }]

}, { timestamps: true });

// Prevent the same user from creating two tasks
// with the exact same deadline and priority.
taskSchema.index(
    { user: 1, dueAt: 1, priority: 1 },
    { unique: true }
);

const Task = mongoose.model("Task", taskSchema);

export default Task;
//this is comment
