import mongoose, { Schema } from "mongoose";

const EventSchema = new Schema(
  {
    title: { type: String, required: true },
    edition: String, // e.g. "2026", set in the italic accent beside the title
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true }, // end of the last day: when it stops being "upcoming"
    multiDay: { type: Boolean, default: false },
    timeText: String, // optional wording that replaces the start time, e.g. "6:30 PM till dawn"
    venue: String,
    summary: { type: String, required: true },
    image: String,
    imagePublicId: String,
    imageWidth: Number,
    imageHeight: Number,
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models?.Event || mongoose.model("Event", EventSchema);
