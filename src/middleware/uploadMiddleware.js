
import upload from "../config/multer.js";

export const uploadTaskFiles = upload.array("attachments", 5);
