import mongoose, { Schema } from "mongoose";

const TestimonySchema = new Schema(
  {
    by: { type: String, required: true },
    message: { type: String, required: true },
    fileLink: String,
    filePublicId: String,
    hidden: { type: Boolean, default: false }, // taken off the website from the dashboard
  },
  { timestamps: true }
);

export default mongoose.models?.Testimony || mongoose.model("Testimony", TestimonySchema);
