// Single source of truth for facts about the business itself (as opposed to
// space/pricing data, which lives in MongoDB). Edit these to keep the
// chatbot's answers accurate — nothing else needs to change.
export const BUSINESS_INFO = {
  name: "Zavion",
  tagline: "Space • Work • Create",
  city: "Pune, Maharashtra, India",
  email: "hello@zavion.in",
  phone: process.env.BUSINESS_PHONE || "+91-XXXXXXXXXX",
  hours: process.env.BUSINESS_HOURS || "Monday to Saturday, 9:00 AM - 8:00 PM",
  spaceCategories: [
    "Office cabins — furnished private offices for individuals, consultants and small businesses",
    "Classrooms — for coaching institutes, training programs and workshops",
    "Studios — acoustically treated podcast / content-creation studios",
    "Meeting rooms — private rooms for meetings, interviews and presentations",
  ],
  bookingProcess:
    "Share your requirement (space type, dates, headcount) through the enquiry form, the chatbot, or by phone/email. The Zavion team confirms availability, shares pricing and next steps, and a visit or booking can usually be arranged the same day.",
};
