import mongoose from "mongoose";

const MONGODB_URI = process.env.DATABASE_URL || "";

export async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  }
}

export default mongoose;
