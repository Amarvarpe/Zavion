import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

const STAFF_ROLES = ["admin", "receptionist"];

// Authenticates any dashboard staff member — either role. Use this for
// routes that both admins and receptionists should be able to reach
// (dashboard summaries, bookings, enquiries, availability toggles, etc).
export async function protectAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) return res.status(401).json({ message: "Admin authentication required." });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!STAFF_ROLES.includes(decoded.role)) return res.status(403).json({ message: "Staff access only." });

    const admin = await Admin.findById(decoded.id).select("-password");
    if (!admin || !admin.active) return res.status(401).json({ message: "Admin account is inactive or invalid." });

    req.admin = admin;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired admin session." });
  }
}

// Chain after protectAdmin on routes that only full administrators should
// reach — e.g. anything that touches the space catalog's core fields
// (adding/removing spaces). Receptionists are blocked with a 403.
export function requireAdmin(req, res, next) {
  if (!req.admin || req.admin.role !== "admin") {
    return res.status(403).json({ message: "This action is restricted to administrators." });
  }
  next();
}
