import mongoose from "mongoose";

const slotSchema = new mongoose.Schema(
  {
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    status: { type: String, enum: ["available", "unavailable"], default: "available" },
    notes: { type: String, trim: true, default: "", maxlength: 300 },
  },
  { _id: true }
);

const spaceAvailabilitySchema = new mongoose.Schema(
  {
    space: { type: mongoose.Schema.Types.ObjectId, ref: "Space", required: true, index: true },
    // Date-only key deliberately avoids timezone/DST surprises. Format: YYYY-MM-DD.
    dateKey: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/, index: true },
    dayStatus: { type: String, enum: ["open", "closed", "custom"], default: "open" },
    slots: { type: [slotSchema], default: [] },
    notes: { type: String, trim: true, default: "", maxlength: 500 },
  },
  { timestamps: true }
);

spaceAvailabilitySchema.index({ space: 1, dateKey: 1 }, { unique: true });

export default mongoose.model("SpaceAvailability", spaceAvailabilitySchema);
