import mongoose from "mongoose";

const connectDB = async () => {
  if (!process.env.CONNECTION_URL) {
    console.error("CONNECTION_URL is not defined in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.CONNECTION_URL);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};

export default connectDB;
