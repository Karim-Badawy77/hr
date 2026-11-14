import "dotenv/config";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { startImageStorage } from "./services/image-storage.js";

const port = Number(process.env.PORT || 3000);
const mongoUri =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/military_hr";

await startImageStorage();
try {
    await mongoose.connect(mongoUri);
    createApp().listen(port, () => console.log(`HR server running on port ${port}`));
} catch (error) {
    console.error("Database connection error:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
}
