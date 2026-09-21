import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    // "admin" = full access, including managing the space catalog.
    // "receptionist" = dashboard staff — can view everything and update day-to-day
    // things like booking/enquiry status and space availability, but cannot
    // add/edit/delete spaces (that's catalog-managed, see utils/syncSpaces.js).
    role: { type: String, enum: ["admin", "receptionist"], default: "receptionist" },
    active: { type: Boolean, default: true },
    lastLoginAt: Date,
  },
  { timestamps: true }
);

adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

adminSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model("Admin", adminSchema);
