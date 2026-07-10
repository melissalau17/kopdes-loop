import { ApiError } from "../../middlewares/error.middleware";

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;

function assertConfigured() {
  if (!WHATSAPP_API_URL || !WHATSAPP_TOKEN) {
    throw new ApiError(500, "WhatsApp integration is not configured (WHATSAPP_API_URL / WHATSAPP_TOKEN)");
  }
}

export async function sendTextMessage(to: string, message: string) {
  assertConfigured();

  const res = await fetch(WHATSAPP_API_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, type: "text", text: { body: message } }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(502, `WhatsApp API error (${res.status}): ${body}`);
  }
  return res.json();
}

export async function sendTemplateMessage(
  to: string,
  templateName: string,
  languageCode: string,
  parameters: string[] = []
) {
  assertConfigured();

  const res = await fetch(WHATSAPP_API_URL!, {
    method: "POST",
    headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: languageCode },
        components: parameters.length
          ? [{ type: "body", parameters: parameters.map((text) => ({ type: "text", text })) }]
          : undefined,
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new ApiError(502, `WhatsApp API error (${res.status}): ${body}`);
  }
  return res.json();
}