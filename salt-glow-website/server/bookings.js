import { createHash, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { frequencies, isFutureBooking, referralSources, services, shoppingService } from "../src/booking-details.js";

import { createInquiryStore } from "./inquiries.js";
import { json, readJsonPost, referencePattern } from "./json-request.js";

const serviceNames = new Set(services.map(({ title }) => title));

function bookingDetails(input) {
  if (!input || typeof input !== "object") return null;
  const text = (key) => typeof input[key] === "string" ? input[key].trim() : "";
  const booking = {
    firstName: text("firstName"),
    lastName: text("lastName"),
    phone: text("phone"),
    email: text("email"),
    service: text("service"),
    date: text("date"),
    time: text("time"),
    frequency: text("frequency"),
    shoppingComments: "",
  };
  const { firstName, lastName, phone, email, service, frequency } = booking;
  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80
      || phone.length > 40 || !/^\d{7,15}$/.test(phone.replace(/\D/g, ""))
      || email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)
      || !serviceNames.has(service) || (frequency && !Object.hasOwn(frequencies, frequency))) return null;
  if (service === shoppingService) {
    booking.shoppingComments = text("shoppingComments");
    if (!booking.shoppingComments || booking.shoppingComments.length > 1000) return null;
  }
  const appointmentPreferences = text("appointmentPreferences");
  const referralSource = text("referralSource");
  if (appointmentPreferences.length > 500 || (referralSource && !referralSources.includes(referralSource))) return null;
  if (appointmentPreferences) booking.appointmentPreferences = appointmentPreferences;
  if (referralSource) booking.referralSource = referralSource;
  return booking;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

function showBookings(response, rows) {
  const counts = new Map();
  for (const { slot } of rows) counts.set(slot, (counts.get(slot) ?? 0) + 1);
  const headings = ["Date and time", "Service", "Customer", "Phone", "Email", "Schedule", "Shopping notes", "Appointment preferences", "How the guest heard about us", "Booking reference"];
  const bookings = rows.map(({ reference, slot, details }) => {
    const { date, time, service, firstName, lastName, phone, email, frequency, shoppingComments, appointmentPreferences = "", referralSource = "" } = JSON.parse(details);
    const when = `${date} ${time}${counts.get(slot) > 1 ? " (same start time as another booking)" : ""}`;
    const cells = [when, service, `${firstName} ${lastName}`, phone, email, frequencies[frequency] ?? "One-time", shoppingComments, appointmentPreferences, referralSource, reference];
    return `<tr>${cells.map((value) => `<td>${escapeHTML(value)}</td>`).join("")}</tr>`;
  }).join("");
  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": "no-store",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Salt Glow bookings</title><style>
    body{font:1rem system-ui,sans-serif;margin:2rem;background:#f7f4ee;color:#28221c}
    div{overflow:auto}table{border-collapse:collapse;width:100%;background:white}
    td,th{padding:.65rem;text-align:left;border-bottom:1px solid #dad1c4;overflow-wrap:anywhere}
    </style><h1>Salt Glow bookings</h1>
    <p><a href="/manager/studio/">Open Customer Studio</a></p>
    <p>Times are in Pacific Time. Use the customer’s phone or email if their appointment needs to change.</p>
    ${rows.length ? `<div><table><thead><tr>${headings.map((title) => `<th scope="col">${title}</th>`).join("")}</tr></thead><tbody>${bookings}</tbody></table></div>` : "<p>No bookings yet.</p>"}
    </html>`);
}

export function createBookingHandler({ database = ":memory:", managerPassword, serveStudio, sendInquiryEmail } = {}) {
  if (database !== ":memory:") mkdirSync(dirname(database), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(database);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS bookings (
      reference TEXT PRIMARY KEY,
      slot TEXT NOT NULL,
      details TEXT NOT NULL
    );
  `);
  const inquiries = createInquiryStore(db, sendInquiryEmail);
  const insert = db.prepare("INSERT INTO bookings VALUES (?, ?, ?) ON CONFLICT(reference) DO NOTHING");
  const find = db.prepare("SELECT details FROM bookings WHERE reference = ?");
  const list = db.prepare("SELECT reference, slot, details FROM bookings ORDER BY slot, reference");
  const hash = (value) => createHash("sha256").update(value).digest();
  const credentials = managerPassword && hash("manager:" + managerPassword);

  return async function handleBookings(request, response, next) {
    const pathname = request.url.split("?")[0];
    const studioPath = pathname === "/manager/studio" || pathname.startsWith("/manager/studio/");
    const studioFeed = pathname === "/manager/studio/api/bookings";
    if (pathname === "/manager/bookings" || studioPath) {
      if (!credentials || (studioPath && !serveStudio)) {
        response.writeHead(404).end();
        return;
      }
      if (request.method !== "GET" && !(studioPath && !studioFeed && request.method === "HEAD")) {
        response.writeHead(405, { Allow: studioPath && !studioFeed ? "GET, HEAD" : "GET" }).end();
        return;
      }
      const auth = /^Basic ([A-Za-z0-9+/=]+)$/i.exec(request.headers.authorization ?? "");
      if (!auth || !timingSafeEqual(hash(Buffer.from(auth[1], "base64")), credentials)) {
        response.writeHead(401, { "WWW-Authenticate": 'Basic realm="Salt Glow bookings"', "Cache-Control": "no-store" }).end();
        return;
      }
      if (studioFeed) {
        response.setHeader("X-Content-Type-Options", "nosniff");
        return json(response, 200, {
          bookings: list.all().map(({ reference, details }) => ({ ...JSON.parse(details), reference })),
          inquiries: inquiries.list(),
        });
      }
      if (studioPath) {
        if (pathname === "/manager/studio") {
          response.writeHead(308, { Location: "/manager/studio/", "Cache-Control": "no-store" }).end();
          return;
        }
        return serveStudio(request, response);
      }
      showBookings(response, list.all());
      return;
    }

    if (pathname === "/api/inquiries") {
      try {
        return await inquiries.submit(request, response);
      } catch {
        return json(response, 503, { error: "Inquiry storage is temporarily unavailable." });
      }
    }
    if (pathname !== "/api/bookings") return next();
    try {
      const body = await readJsonPost(request, response, "Booking");
      if (!body) return;
      const { input } = body;
      const booking = bookingDetails(input);
      const reference = input?.id;
      if (!booking || typeof reference !== "string" || !referencePattern.test(reference)) {
        return json(response, 400, { error: "Invalid booking details." });
      }
      const details = JSON.stringify(booking);
      if (!find.get(reference) && isFutureBooking(booking.date, booking.time)) {
        insert.run(reference, `${booking.date}T${booking.time}`, details);
      }
      const saved = find.get(reference);
      if (!saved) return json(response, 400, { error: "Choose a future appointment." });
      if (saved.details !== details) return json(response, 409, { error: "This booking reference is already in use." });
      return json(response, 200, { reference });
    } catch {
      return json(response, 503, { error: "Booking storage is temporarily unavailable." });
    }
  };
}
