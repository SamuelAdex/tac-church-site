import mongoose from "mongoose";

let connecting = null;

export const connectToDB = async () => {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined in environment variables");
  }

  // Share one attempt between requests that arrive together; a dropped connection reconnects.
  connecting ??= mongoose
    .connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    })
    .finally(() => {
      connecting = null;
    });
  await connecting;
};
