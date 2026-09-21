import { Router } from "express";
import { getAvailability, saveAvailability, deleteAvailability } from "../controllers/availabilityController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

// Read is public so the customer pages can show the receptionist's schedule.
router.get("/", getAvailability);

// Only authenticated dashboard staff can change date/time availability.
router.put("/", protectAdmin, saveAvailability);
router.delete("/", protectAdmin, deleteAvailability);

export default router;
