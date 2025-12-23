import mongoose from "mongoose";
import config from "../config.js";

export async function connectToDatabase() {
  try {
    await mongoose.connect(config.MONGODB_URI);
    console.error("Connected to MongoDB database");
  } catch (error) {
    console.error("Error connecting to MongoDB database:", error);
    throw error;
  }

  return mongoose;
}
