import mongoose from "mongoose";
import "dotenv/config";

export const initializeDatabase = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error(
        "MONGODB_URI environment variable is not set. Please configure it in your .env file."
      );
    }

    await mongoose.connect(mongoURI);
    console.log("MongoDB Atlas connected successfully");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    process.exit(1);
  }
};

export const closeDatabase = async () => {
  await mongoose.disconnect();
};
