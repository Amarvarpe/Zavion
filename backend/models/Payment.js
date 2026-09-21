import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["pending", "partial", "paid", "overdue", "refunded"],
      default: "pending",
      index: true,
    },
    method: { type: String, enum: ["cash", "upi", "bank_transfer", "card", "other"], default: "other" },
    reference: { type: String, trim: true },
    paidAt: Date,
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
