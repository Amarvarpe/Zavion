import "dotenv/config";

import whatsappRoutes from "./routes/whatsappRoutes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import {
  syncSpacesFromCatalog,
  watchSpacesCatalog,
} from "./utils/syncSpaces.js";
import authRoutes from "./routes/authRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import chatbotRoutes from "./routes/chatbotRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import spaceRoutes from "./routes/spaceRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";
import mediaRoutes from "./routes/mediaRoutes.js";
import agamanRoutes from "./routes/agamanRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Render/Cloudflare sit in front of this app as a reverse proxy — trust the
// first hop so req.ip and rate-limiting see the real client IP.
app.set("trust proxy", 1);

// Configure allowed frontend origins.
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(/[;,]/)
  .map((origin) => origin.trim())
  .filter(Boolean);

// Allow Vite's alternate local port during development.
if (process.env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:5174");
}

app.use(helmet());
app.use(compression());

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, health checks) that send no Origin header.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: false,
  })
);

app.use(express.json({ limit: "1mb" }));

// Basic brute-force protection on the login route.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many login attempts. Please try again later.",
  },
});

// Basic anti-spam protection on the public enquiry form.
const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many enquiries submitted. Please try again later.",
  },
});

// The chatbot can call an external AI API per message, so it gets its own,
// slightly more generous limiter to keep both cost and abuse in check.
const chatbotLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "You're sending messages a bit too fast. Please slow down.",
  },
});

app.get("/api/health", (req, res) =>
  res.json({ ok: true, service: "zavion-backend" })
);

app.use("/api/auth/login", loginLimiter);

app.use("/api/enquiries", (req, res, next) =>
  req.method === "POST"
    ? enquiryLimiter(req, res, next)
    : next()
);

app.use("/api/chatbot", chatbotLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/spaces", spaceRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/whatsapp", whatsappRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/agaman", agamanRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(async () => {
    // Keep the space catalog (backend/data/spacesCatalog.js) in sync with the
    // database on every boot, so a developer edit there automatically shows
    // up on both the customer page and the admin dashboard — no manual
    // dashboard entry required.
    try {
      await syncSpacesFromCatalog();
    } catch (err) {
      console.error("Space catalog sync failed:", err.message);
    }

    // Keep syncing on every save after boot too, so the developer doesn't
    // have to restart the server for a catalog edit to show up.
    watchSpacesCatalog();

    app.listen(PORT, () =>
      console.log(`Zavion API running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  });