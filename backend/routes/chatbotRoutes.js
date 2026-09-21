import { Router } from "express";
import { chatMessage, submitChatEnquiry } from "../controllers/chatbotController.js";

const router = Router();
router.post("/message", chatMessage); // public: customer-facing chat widget
router.post("/enquiry", submitChatEnquiry); // public: turns a chat into a real enquiry
export default router;
