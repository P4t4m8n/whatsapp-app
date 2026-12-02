// Pretends to be Meta: sends one fake incoming WhatsApp message to your local API.
// Usage:  node --env-file=.env fake-webhook.js "your message text" [from-number]

const crypto = require("crypto");

const url = process.env.WEBHOOK_URL || "http://localhost:3000/webhook";
const secret = process.env.WA_APP_SECRET;
const text = process.argv[2] || "Hello from the fake customer";
const from = process.argv[3] || "972500000000";

if (!secret) {
  console.error("WA_APP_SECRET is missing. Run with: node --env-file=.env fake-webhook.js");
  process.exit(1);
}

const body = JSON.stringify({
  object: "whatsapp_business_account",
  entry: [
    {
      id: process.env.WA_MESSAGING_ACCOUNT_ID || "FAKE_ACCOUNT_ID",
      changes: [
        {
          field: "messages",
          value: {
            messaging_product: "whatsapp",
            metadata: {
              display_phone_number: "15550000000",
              phone_number_id: process.env.WA_PHONE_NUMBER_ID || "FAKE_PHONE_NUMBER_ID",
            },
            contacts: [{ profile: { name: "Test Customer" }, wa_id: from }],
            messages: [
              {
                from,
                id: "wamid.FAKE" + Date.now(),
                timestamp: String(Math.floor(Date.now() / 1000)),
                type: "text",
                text: { body: text },
              },
            ],
          },
        },
      ],
    },
  ],
});

// Same signature Meta adds: HMAC SHA-256 of the body, keyed with the app secret.
const signature = "sha256=" + crypto.createHmac("sha256", secret).update(body).digest("hex");

fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Hub-Signature-256": signature },
  body,
})
  .then((res) => console.log("Sent fake message. Your API answered:", res.status))
  .catch((err) => console.error("Could not reach", url, "-", err.message));
