import mongoose, { Schema } from "mongoose";

// Failed dashboard sign-ins per address. MongoDB removes each record after the window passes.
const LoginAttemptSchema = new Schema({
  ip: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export default mongoose.models?.LoginAttempt || mongoose.model("LoginAttempt", LoginAttemptSchema);
