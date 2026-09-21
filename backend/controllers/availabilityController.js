import Space from "../models/Space.js";
import SpaceAvailability from "../models/SpaceAvailability.js";
import Booking from "../models/Booking.js";
import { spacesCatalog } from "../data/spacesCatalog.js";

const CATALOG_IDS = spacesCatalog.map((space) => space.catalogId);

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function validDateKey(value) {
  if (!DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function timeMinutes(value) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function validateSlots(slots) {
  if (!Array.isArray(slots)) return "Slots must be an array.";
  const cleaned = slots.map((slot) => ({
    startTime: String(slot.startTime || ""),
    endTime: String(slot.endTime || ""),
    status: slot.status || "available",
    notes: String(slot.notes || "").trim(),
  }));

  for (const slot of cleaned) {
    if (!TIME_RE.test(slot.startTime) || !TIME_RE.test(slot.endTime)) return "Every slot needs a valid start and end time.";
    if (timeMinutes(slot.endTime) <= timeMinutes(slot.startTime)) return "Slot end time must be later than start time.";
    if (!["available", "unavailable"].includes(slot.status)) return "Invalid slot status.";
  }

  const sorted = [...cleaned].sort((a, b) => timeMinutes(a.startTime) - timeMinutes(b.startTime));
  for (let i = 1; i < sorted.length; i += 1) {
    if (timeMinutes(sorted[i].startTime) < timeMinutes(sorted[i - 1].endTime)) {
      return "Time slots cannot overlap.";
    }
  }
  return null;
}

function dayRange(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  return { start: new Date(Date.UTC(y, m - 1, d)), end: new Date(Date.UTC(y, m - 1, d + 1)) };
}

export async function getAvailability(req, res) {
  const { spaceId, date, from, to } = req.query;

  if (spaceId) {
    const space = await Space.findOne({ _id: spaceId, catalogId: { $in: CATALOG_IDS }, archivedFromCatalog: { $ne: true } }).lean();
    if (!space) return res.status(404).json({ message: "Space not found." });

    if (date) {
      if (!validDateKey(date)) return res.status(400).json({ message: "Invalid date. Use YYYY-MM-DD." });
      const config = await SpaceAvailability.findOne({ space: spaceId, dateKey: date }).lean();
      const { start, end } = dayRange(date);
      const bookings = await Booking.find({
        space: spaceId,
        status: { $in: ["reserved", "active"] },
        startDate: { $lt: end },
        endDate: { $gt: start },
      }).select("startDate endDate status").lean();
      return res.json({ space, date, dayStatus: config?.dayStatus || "open", slots: config?.slots || [], notes: config?.notes || "", booked: bookings.length > 0 });
    }
  }

  if (date && !spaceId) {
    if (!validDateKey(date)) return res.status(400).json({ message: "Invalid date. Use YYYY-MM-DD." });
    const catalogSpaces = await Space.find({ catalogId: { $in: CATALOG_IDS }, archivedFromCatalog: { $ne: true } }).select("_id").lean();
    const catalogSpaceIds = catalogSpaces.map((space) => space._id);
    const records = await SpaceAvailability.find({ dateKey: date, space: { $in: catalogSpaceIds } }).lean();
    return res.json({ date, availability: records });
  }

  if (from || to) {
    const start = from || to;
    const end = to || from;
    if (!validDateKey(start) || !validDateKey(end) || start > end) {
      return res.status(400).json({ message: "Invalid date range. Use YYYY-MM-DD and ensure from is not after to." });
    }
    const query = { dateKey: { $gte: start, $lte: end } };
    if (spaceId) query.space = spaceId;
    const records = await SpaceAvailability.find(query).sort({ dateKey: 1 }).lean();
    return res.json({ availability: records });
  }

  return res.status(400).json({ message: "Provide spaceId + date, or from + to." });
}

export async function saveAvailability(req, res) {
  const { spaceId, dateKey, dayStatus = "open", slots = [], notes = "" } = req.body;
  if (!spaceId || !validDateKey(dateKey)) return res.status(400).json({ message: "Space and a valid date are required." });
  if (!["open", "closed", "custom"].includes(dayStatus)) return res.status(400).json({ message: "Invalid day status." });
  const slotError = validateSlots(slots);
  if (slotError) return res.status(400).json({ message: slotError });

  const space = await Space.findOne({ _id: spaceId, catalogId: { $in: CATALOG_IDS }, archivedFromCatalog: { $ne: true } });
  if (!space) return res.status(404).json({ message: "Space not found." });

  const { start, end } = dayRange(dateKey);
  const activeBooking = await Booking.exists({
    space: spaceId,
    status: { $in: ["reserved", "active"] },
    startDate: { $lt: end },
    endDate: { $gt: start },
  });
  if (activeBooking) return res.status(409).json({ message: "This date already has an active/reserved booking. Availability cannot be changed until the booking is cancelled or completed." });

  // Closed/open days do not need stale slot rules. Custom days retain their exact slot rules.
  const normalizedSlots = dayStatus === "custom" ? slots : [];
  const record = await SpaceAvailability.findOneAndUpdate(
    { space: spaceId, dateKey },
    { space: spaceId, dateKey, dayStatus, slots: normalizedSlots, notes: String(notes || "").trim() },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();

  res.json({ availability: record });
}

export async function deleteAvailability(req, res) {
  const { spaceId, dateKey } = req.body;
  if (!spaceId || !validDateKey(dateKey)) return res.status(400).json({ message: "Space and a valid date are required." });
  await SpaceAvailability.deleteOne({ space: spaceId, dateKey });
  res.json({ message: "Date reset to the normal open schedule." });
}
