import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";

function signToken(admin) {
  return jwt.sign(
    { id: admin._id.toString(), role: admin.role, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password are required." });

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!admin || !admin.active || !(await admin.comparePassword(password))) {
    return res.status(401).json({ message: "Invalid admin credentials." });
  }

  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.json({
    token: signToken(admin),
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  });
}

export async function me(req, res) {
  res.json({ admin: req.admin });
}

export async function logout(req, res) {
  // JWT is stateless; the client removes its token. This endpoint gives the UI a consistent logout action.
  res.json({ message: "Logged out." });
}
