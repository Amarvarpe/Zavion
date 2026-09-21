import mongoose from "mongoose";

const agreementSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    agreementNumber: { type: String, trim: true },
    status: { type: String, enum: ["draft", "active", "expired"], default: "draft" },
    startDate: Date,
    endDate: Date,
    notes: String,
  },
  { timestamps: true }
);

export default mongoose.model("Agreement", agreementSchema);
