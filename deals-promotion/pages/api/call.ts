import type { NextApiRequest, NextApiResponse } from "next";
import { parsePhoneNumber } from "libphonenumber-js";
import twilio from "twilio";

/**
 * POST /api/call
 *
 * Validates the phone number, then uses Twilio to place an outbound call.
 * The call uses the /api/twilio/voice webhook for the voice message.
 *
 * Request body: { phoneNumber: "+14155552671" }
 * Response: { success: true, message: string } or { error: string }
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !twilioPhone) {
    return res.status(500).json({
      error: "Server misconfiguration: Twilio credentials not set",
    });
  }

  const { phoneNumber } = req.body;

  if (!phoneNumber || typeof phoneNumber !== "string") {
    return res.status(400).json({ error: "Missing or invalid phoneNumber" });
  }

  // Validate and normalize to E.164
  let parsed;
  try {
    parsed = parsePhoneNumber(phoneNumber);
  } catch {
    return res.status(400).json({ error: "Invalid phone number" });
  }

  if (!parsed || !parsed.isValid()) {
    return res.status(400).json({ error: "Invalid phone number" });
  }

  const e164 = parsed.format("E.164");

  // Build absolute URL for the Twilio voice webhook (required for production)
  const baseUrl =
    process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : process.env.BASE_URL || "http://localhost:3000";

  const voiceWebhookUrl = `${baseUrl}/api/twilio/voice`;

  const client = twilio(accountSid, authToken);

  try {
    const call = await client.calls.create({
      to: e164,
      from: twilioPhone,
      url: voiceWebhookUrl,
    });

    return res.status(200).json({
      success: true,
      message: "Call initiated successfully",
      sid: call.sid,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown Twilio error";
    return res.status(500).json({
      error: "Failed to place call",
      message: msg,
    });
  }
}
