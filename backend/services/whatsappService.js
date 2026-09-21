import { runZavionAgent } from "./zavionAgent.js";

const GRAPH_VERSION =
  process.env.WHATSAPP_GRAPH_API_VERSION || "v25.0";

function getConfig() {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId =
    process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId) {
    throw new Error(
      "WhatsApp API is not configured. Set WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID.",
    );
  }

  return {
    token,
    phoneNumberId,
  };
}

export async function sendWhatsAppText(to, text) {
  const { token, phoneNumberId } =
    getConfig();

  const body = {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to,
    type: "text",
    text: {
      preview_url: false,
      body: String(text || "").slice(
        0,
        4096,
      ),
    },
  };

  const response = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(body),
    },
  );

  const payload = await response
    .json()
    .catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `WhatsApp API ${response.status}: ${JSON.stringify(
        payload,
      )}`,
    );
  }

  return payload;
}

export function extractIncomingMessages(
  body,
) {
  const messages = [];

  for (const entry of body?.entry || []) {
    for (const change of entry?.changes || []) {
      const value = change?.value;

      if (value?.messages) {
        for (const message of value.messages) {
          if (
            message?.from &&
            message?.type === "text" &&
            message?.text?.body
          ) {
            const contact = (
              value.contacts || []
            ).find(
              (c) =>
                c.wa_id === message.from,
            );

            messages.push({
              id: message.id,
              from: message.from,
              text: message.text.body,
              name:
                contact?.profile?.name ||
                "WhatsApp Customer",
              timestamp:
                message.timestamp,
            });
          }
        }
      }
    }
  }

  return messages;
}

export async function handleIncomingWhatsAppMessage({
  message,
  history = [],
}) {
  const result = await runZavionAgent({
    message: message.text,
    history,
    source: "WhatsApp",
  });

  await sendWhatsAppText(
    message.from,
    result.reply,
  );

  return result;
}