import WhatsAppConversation from "../models/WhatsAppConversation.js";

import {
  extractIncomingMessages,
  handleIncomingWhatsAppMessage,
} from "../services/whatsappService.js";

export function verifyWhatsAppWebhook(
  req,
  res,
) {
  const mode =
    req.query["hub.mode"];

  const token =
    req.query["hub.verify_token"];

  const challenge =
    req.query["hub.challenge"];

  const expected =
    process.env.WHATSAPP_VERIFY_TOKEN;

  if (
    mode === "subscribe" &&
    expected &&
    token === expected
  ) {
    return res
      .status(200)
      .send(challenge);
  }

  return res.sendStatus(403);
}

export async function receiveWhatsAppWebhook(
  req,
  res,
) {
  // Acknowledge Meta immediately.
  res.sendStatus(200);

  const messages =
    extractIncomingMessages(req.body);

  for (const message of messages) {
    try {
      const conversation =
        await WhatsAppConversation.findOne(
          {
            waId: message.from,
          },
        );

      const duplicate =
        conversation?.messages?.some(
          (item) =>
            item.waMessageId ===
            message.id,
        );

      if (duplicate) continue;

      const history = (
        conversation?.messages || []
      )
        .slice(-18)
        .map((item) => ({
          role: item.role,
          text: item.text,
        }));

      await WhatsAppConversation.findOneAndUpdate(
        { waId: message.from },
        {
          $set: {
            customerName: message.name,
            lastMessageAt: new Date(),
          },
          $push: {
            messages: {
              role: "user",
              text: message.text,
              waMessageId: message.id,
              at: new Date(),
            },
          },
        },
        {
          upsert: true,
          new: true,
        },
      );

      const result =
        await handleIncomingWhatsAppMessage(
          {
            message,
            history,
          },
        );

      await WhatsAppConversation.findOneAndUpdate(
        { waId: message.from },
        {
          $set: {
            lastMessageAt: new Date(),
          },
          $push: {
            messages: {
              role: "bot",
              text: result.reply,
              at: new Date(),
            },
          },
        },
      );
    } catch (error) {
      console.error(
        "WhatsApp webhook processing failed:",
        error,
      );
    }
  }
}