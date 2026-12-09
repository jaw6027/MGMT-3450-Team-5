import { json, readJsonPost, referencePattern } from "./json-request.js";

const emailAddress = /^[^\s@<>,;?&#%]+@[^\s@<>,;?&#%]+\.[^\s@<>,;?&#%]+$/;

function inquiryDetails(input) {
  if (!input || typeof input !== "object") return null;
  const text = key => typeof input[key] === "string" ? input[key].trim() : "";
  const name = text("name");
  const email = text("email");
  const message = text("message");
  if (!name || name.length > 100 || email.length > 254 || !emailAddress.test(email)
      || !message || message.length > 2000) return null;
  return { name, email, message };
}

export function createInquiryEmailSender({ apiKey, from, to } = {}, send = fetch) {
  if (!apiKey || !emailAddress.test(from ?? "") || !emailAddress.test(to ?? "")) return;
  return async ({ reference, name, email, message }) => {
    const response = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `website-inquiry/${reference}`,
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: "New Salt Glow website inquiry",
        text: `From: ${name} <${email}>\nInquiry reference: ${reference}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const result = await response.json();
    return typeof result.id === "string" && result.id.length > 0;
  };
}

export function createInquiryStore(db, sendEmail) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS website_inquiries (
      reference TEXT PRIMARY KEY,
      received_at TEXT NOT NULL,
      details TEXT NOT NULL,
      emailed INTEGER NOT NULL DEFAULT 0
    );
  `);
  const insert = db.prepare("INSERT INTO website_inquiries (reference, received_at, details) VALUES (?, ?, ?) ON CONFLICT(reference) DO NOTHING");
  const find = db.prepare("SELECT details, emailed FROM website_inquiries WHERE reference = ?");
  const markEmailed = db.prepare("UPDATE website_inquiries SET emailed = 1 WHERE reference = ?");
  const list = db.prepare("SELECT reference, received_at, details FROM website_inquiries ORDER BY received_at DESC, reference");
  const sending = new Map();

  async function emailInquiry(reference, inquiry) {
    try {
      if (await sendEmail({ reference, ...inquiry })) markEmailed.run(reference);
    } catch {
      // The saved inquiry remains available in Customer Studio if email is unavailable.
    } finally {
      sending.delete(reference);
    }
  }

  return {
    list() {
      return list.all().map(({ reference, received_at, details }) => ({
        ...JSON.parse(details), reference, receivedAt: received_at,
      }));
    },
    async submit(request, response) {
      const body = await readJsonPost(request, response, "Inquiry");
      if (!body) return;
      const { input } = body;
      const reference = input?.id;
      const inquiry = inquiryDetails(input);
      if (!inquiry || typeof reference !== "string" || !referencePattern.test(reference)) {
        return json(response, 400, { error: "Invalid inquiry details." });
      }

      const details = JSON.stringify(inquiry);
      insert.run(reference, new Date().toISOString(), details);
      const saved = find.get(reference);
      if (saved.details !== details) return json(response, 409, { error: "This inquiry reference is already in use." });

      if (sendEmail && !saved.emailed) {
        if (!sending.has(reference)) {
          sending.set(reference, Promise.resolve().then(() => emailInquiry(reference, inquiry)));
        }
        await sending.get(reference);
      }
      return json(response, 200, { reference });
    },
  };
}
