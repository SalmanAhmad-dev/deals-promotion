import type { NextApiRequest, NextApiResponse } from "next";

/**
 * GET/POST /api/twilio/voice
 *
 * Twilio webhook endpoint. When a call is placed, Twilio requests this URL
 * to get the TwiML instructions for what to do (e.g. play a voice message).
 *
 * Responds with TwiML XML:
 * <Response>
 *   <Say>Hello! This is a test call from your Vercel app.</Say>
 * </Response>
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).end();
  }

  const audioUrl = "https://deals-promotion.vercel.app/promo.mp3";

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Play>${audioUrl}</Play>
  <Hangup/>
</Response>`;

  res.setHeader("Content-Type", "text/xml");
  res.status(200).send(twiml);
}