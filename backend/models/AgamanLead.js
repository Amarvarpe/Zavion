import mongoose from "mongoose";
import { INDUSTRIES, STATUSES, ATTRIBUTION_KEYS } from "../utils/agamanLead.js";
const { Schema } = mongoose;
const str = (max, required = false) => ({ type: String, trim: true, maxlength: max, required, default: required ? undefined : "" });
const attributionSchema = new Schema(Object.fromEntries(ATTRIBUTION_KEYS.map(key => [key, str(150)])), { _id: false });
const schema = new Schema({
  reference: { type: String, required: true, unique: true, immutable: true },
  name: str(100, true), company: str(150, true), phone: { ...str(10, true), match: /^[6-9]\d{9}$/ },
  email: str(254), city: str(100, true), industry: { type: String, required: true, enum: INDUSTRIES },
  designation: str(100), entrances: { type: String, enum: ["", "1", "2–5", "6+", "Not sure"], default: "" },
  message: str(1500), attribution: { type: attributionSchema, default: () => ({}) },
  source: str(150, true), consent: { type: Boolean, required: true, immutable: true },
  consentVersion: { ...str(50, true), immutable: true }, consentAt: { type: Date, required: true, immutable: true },
  status: { type: String, enum: STATUSES, default: "New", index: true },
  notes: str(3000), followUp: str(10),
}, { timestamps: true, collection: "agaman_leads" });
schema.index({ createdAt: -1 });
schema.index({ status: 1, createdAt: -1 });
export default mongoose.models.AgamanLead || mongoose.model("AgamanLead", schema);
