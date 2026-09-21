import { Router } from "express";
import { listSpaces, toggleSpaceAvailability } from "../controllers/spaceController.js";
import { protectAdmin } from "../middleware/authMiddleware.js";

const router = Router();

// Public: customer page + admin dashboard read the same catalog-backed list.
router.get("/", listSpaces);

// Operational availability is the only space property staff can change here.
router.patch("/:id/availability", protectAdmin, toggleSpaceAvailability);

export default router;
