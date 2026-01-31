# Deals Promotion – Twilio Outbound Call

A minimal Vercel project that lets users select a country, enter a phone number, validate it to E.164, and place an outbound call via Twilio.

## Features

- **Frontend**: Country dropdown, phone input, Call button
- **Validation**: Uses `libphonenumber-js` to validate and format numbers to E.164
- **Backend**: Serverless API that calls Twilio to place outbound calls
- **Twilio webhook**: Responds with TwiML to play a voice message

## Project Structure

```
pages/
  index.tsx           ← React UI (country dropdown, phone input, Call button)
  _app.tsx            ← Next.js app wrapper
api/
  call.ts             ← POST /api/call – initiates Twilio call
  twilio/voice.ts     ← GET/POST /api/twilio/voice – Twilio webhook (TwiML)
```

## Prerequisites

- Node.js 18+
- Twilio account (free tier works)
- Twilio phone number

## Environment Variables

Configure these in Vercel (Project → Settings → Environment Variables):

| Variable              | Description                    |
|-----------------------|--------------------------------|
| `TWILIO_ACCOUNT_SID`  | Twilio Account SID             |
| `TWILIO_AUTH_TOKEN`   | Twilio Auth Token              |
| `TWILIO_PHONE_NUMBER` | Your Twilio phone number (E.164) |

## Deploy to Vercel

1. **Push to GitHub** (or connect another git provider)
2. **Import project** at [vercel.com/new](https://vercel.com/new)
3. **Add environment variables** in Project → Settings → Environment Variables:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_PHONE_NUMBER`
4. **Deploy** – Vercel will build and deploy automatically

## Twilio Configuration

- Vercel exposes your app over HTTPS; Twilio can use this for webhooks
- The `/api/twilio/voice` URL is built as: `https://<your-vercel-domain>/api/twilio/voice`
- No extra Twilio dashboard configuration is needed; the webhook URL is passed when creating the call

## API Reference

### POST /api/call

**Request body:**

```json
{
  "phoneNumber": "+14155552671"
}
```

**Success response (200):**

```json
{
  "success": true,
  "message": "Call initiated successfully",
  "sid": "CAxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
}
```

**Error response (4xx/5xx):**

```json
{
  "error": "Error description",
  "message": "Optional detail"
}
```

### GET/POST /api/twilio/voice

Twilio webhook. Returns TwiML:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say>Hello! This is a test call from your Vercel app.</Say>
</Response>
```

## License

MIT
