import Enquiry from "../models/Enquiry.js";
import { isValidPhone, normalizePhone, PHONE_ERROR_MESSAGE } from "../utils/validators.js";
import { runZavionAgent } from "../services/zavionAgent.js";

export async function chatMessage(req, res) {
  const { message, history = [] } = req.body;
  if (!message || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ message: "A message is required." });
  }

  try {
    const result = await runZavionAgent({ message: message.trim(), history: Array.isArray(history) ? history : [] });
    res.json(result);
  } catch (error) {
    console.error("Zavion AI agent error:", error);
    res.status(200).json({
      reply: "I'm having trouble reaching my AI service right now. I can still help you submit an enquiry to the Zavion team.",
      source: "error-fallback",
      actions: ["Get a quote", "Talk to reception"],
    });
  }
}

// Kept for the existing chatbot form and as a safe manual fallback.
export async function submitChatEnquiry(req, res) {
  const { name, phone, email, enquirerType, purpose, message, transcript = [] } = req.body;
  if (!name || !name.trim()) return res.status(400).json({ message: "Name is required." });
  if (!phone || !isValidPhone(phone)) return res.status(400).json({ message: PHONE_ERROR_MESSAGE });

  const enquiry = await Enquiry.create({
    name: name.trim(),
    phone: normalizePhone(phone),
    email,
    enquirerType,
    purpose,
    message,
    source: "Chatbot",
    chatTranscript: Array.isArray(transcript)
      ? transcript.slice(-40).map((t) => ({ role: t.role === "bot" ? "bot" : "user", text: String(t.text || "").slice(0, 2000) }))
      : [],
  });

  res.status(201).json({ enquiry });
}
