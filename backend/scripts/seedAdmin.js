import "dotenv/config";
import { connectDB } from "../config/db.js";
import Admin from "../models/Admin.js";

const email = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
const password = process.env.ADMIN_PASSWORD || "";
const name = process.env.ADMIN_NAME || "Zavion Admin";

// "admin" = full access (can manage the space catalog). "receptionist" =
// dashboard staff (everything except adding/editing/deleting spaces).
// Example: ADMIN_ROLE=receptionist node scripts/seedAdmin.js
const role = (process.env.ADMIN_ROLE || "admin").toLowerCase().trim();

if (!email || !password) {
  console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running the seed script.");
  process.exit(1);
}

if (!["admin", "receptionist"].includes(role)) {
  console.error(`Invalid ADMIN_ROLE "${role}". Use "admin" or "receptionist".`);
  process.exit(1);
}

await connectDB();

const existing = await Admin.findOne({ email });
if (existing) {
  existing.name = name;
  existing.password = password;
  existing.role = role;
  existing.active = true;
  await existing.save();
  console.log(`Staff account updated: ${email} (role: ${role})`);
} else {
  await Admin.create({ name, email, password, role });
  console.log(`Staff account created: ${email} (role: ${role})`);
}

process.exit(0);
