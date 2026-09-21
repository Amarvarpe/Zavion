// ============================================================================
// Zavion space catalog — the single source of truth for every space.
//
// HOW THIS WORKS
// - The developer adds, edits, or removes entries in this file.
// - On every server start, utils/syncSpaces.js upserts this list into the
//   Space collection (matched by `catalogId`, which must stay stable and
//   unique — don't reuse an old id for a different space).
// - Both the customer-facing "Spaces" page and the admin dashboard's
//   "Spaces" section read from the same database records, so they always
//   agree — nobody has to manually re-enter a space in the dashboard.
// - Removing an entry here does NOT delete its database record (so past
//   bookings/enquiries still resolve) — it's archived instead and drops out
//   of both the customer page and the dashboard list.
// - Day-to-day availability (open/closed for booking) is NOT set here — it's
//   toggled from the admin dashboard by staff and is left alone on sync.
//
// FIELD NOTES
// - price: plain number, in rupees (e.g. 25000, not "₹25,000").
// - pricingType: "hour" | "day" | "month".
// - image: path served from frontend/public, e.g. "/images/office.jpg".
// ============================================================================

export const spacesCatalog = [
  {
    catalogId: "professional-office",
    name: "Professional Office",
    category: "Office cabin",
    area: "80 sq.ft",
    capacity: 1,
    price: 20000,
    pricingType: "month",
    image: "/images/office.png",
    description:
      "A professional furnished office space suitable for businesses, consultants and professionals.",
    amenities: ["High-Speed WiFi", "Air Conditioning", "Power Backup", "Furniture"],
    suitableFor: ["Consulting", "Office", "Professional Services"],
  },
  {
    catalogId: "coaching-classroom",
    name: "Coaching Classroom",
    category: "Classroom",
    area: "400 sq.ft",
    capacity: 20,
    price: 35000,
    pricingType: "month",
    image: "/images/classroom.png",
    description:
      "A spacious classroom designed for coaching institutes, training programs and workshops.",
    amenities: ["Projector", "Whiteboard", "WiFi", "Air Conditioning"],
    suitableFor: ["Coaching", "Training", "Workshops"],
  },
  {
    catalogId: "podcast-studio",
    name: "Podcast Studio",
    category: "Studio",
    area: "160 sq.ft",
    capacity: 4,
    price: 1500,
    pricingType: "hour",
    image: "/images/podcast.png",
    description: "A professionally designed studio suitable for podcasting and content creation.",
    amenities: ["Acoustic Treatment", "Microphones", "Camera Setup", "Control Room"],
    suitableFor: ["Podcasting", "Content Creation", "Recording"],
  },
  {
    catalogId: "meeting-room",
    name: "Meeting Room",
    category: "Meeting",
    area: "100 sq.ft",
    capacity: 5,
    price: 800,
    pricingType: "hour",
    image: "/images/meeting-room.png",
    description: "A private and professional meeting space for discussions, presentations and client meetings.",
    amenities: ["WiFi", "Display", "Air Conditioning", "Conference Table"],
    suitableFor: ["Meetings", "Interviews", "Presentations"],
  },
];

export default spacesCatalog;
