import mongoose from "mongoose";

const spaceSchema = new mongoose.Schema(
  {
    // Stable slug matching an entry in backend/data/spacesCatalog.js. Present
    // on catalog-managed spaces (the normal case); absent on legacy/manual
    // entries created directly through the admin API.
    catalogId: { type: String, trim: true, unique: true, sparse: true, index: true },

    name: { type: String, required: true, trim: true },
    type: { type: String, trim: true },
    category: { type: String, trim: true },
    location: { type: String, trim: true },
    area: { type: String, trim: true },
    capacity: { type: Number, default: 1, min: 1 },
    price: { type: Number, default: 0, min: 0 },
    pricingType: { type: String, enum: ["hour", "day", "month"], default: "month" },
    available: { type: Boolean, default: true },
    description: { type: String, trim: true },
    image: { type: String, trim: true },
    amenities: { type: [String], default: [] },
    suitableFor: { type: [String], default: [] },

    // Set when a space is removed from the developer-maintained catalog.
    // Kept (not deleted) so historical bookings/enquiries still resolve.
    archivedFromCatalog: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Space", spaceSchema);
