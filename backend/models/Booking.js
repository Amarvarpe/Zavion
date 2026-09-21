import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    space: { type: mongoose.Schema.Types.ObjectId, ref: "Space", required: true },
    startDate: { type: Date, required: true, index: true },
    endDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["reserved", "active", "completed", "cancelled"],
      default: "reserved",
      index: true,
    },
    amount: { type: Number, required: true, min: 0, default: 0 },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
