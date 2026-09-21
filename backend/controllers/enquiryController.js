import Enquiry from "../models/Enquiry.js";
import { isValidPhone, normalizePhone, PHONE_ERROR_MESSAGE } from "../utils/validators.js";

export async function createEnquiry(req, res) {
  const payload = { ...req.body };

  if (!payload.phone || !isValidPhone(payload.phone)) {
    return res.status(400).json({ message: PHONE_ERROR_MESSAGE });
  }
  payload.phone = normalizePhone(payload.phone);

  const enquiry = await Enquiry.create(payload);
  res.status(201).json({ enquiry });
}

export async function listEnquiries(req, res) {
  const filter = {};
  if (req.query.status && req.query.status !== "all") filter.status = req.query.status;
  if (req.query.enquirerType && req.query.enquirerType !== "all") filter.enquirerType = req.query.enquirerType;
  const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 });
  res.json({ enquiries });
}

export async function updateEnquiry(req, res) {
  const payload = { ...req.body };
  if (payload.phone) {
    if (!isValidPhone(payload.phone)) {
      return res.status(400).json({ message: PHONE_ERROR_MESSAGE });
    }
    payload.phone = normalizePhone(payload.phone);
  }
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true });
  if (!enquiry) return res.status(404).json({ message: "Enquiry not found." });
  res.json({ enquiry });
}
