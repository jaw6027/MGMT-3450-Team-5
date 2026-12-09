import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createBookingHandler } from "./bookings.js";
import { createInquiryEmailSender } from "./inquiries.js";

const managerPassword = process.env.BOOKING_MANAGER_PASSWORD;
if (!managerPassword) throw new Error("Set BOOKING_MANAGER_PASSWORD before starting the booking server.");

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const studioDist = fileURLToPath(new URL("../../dist", import.meta.url));
const database = process.env.BOOKING_DATABASE ?? fileURLToPath(new URL("../.bookings/appointments.sqlite", import.meta.url));
if (database === ":memory:" || [dist, studioDist].some(root => resolve(database).startsWith(root + sep))) {
  throw new Error("BOOKING_DATABASE must point to a persistent file outside both web build directories.");
}
process.umask(0o077);
const sendInquiryEmail = createInquiryEmailSender({
  apiKey: process.env.RESEND_API_KEY,
  from: process.env.INQUIRY_EMAIL_FROM,
  to: process.env.INQUIRY_EMAIL_TO,
});
const handleBookings = createBookingHandler({ database, managerPassword, serveStudio, sendInquiryEmail });
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

async function serveSite(request, response, root = dist, prefix = "") {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (!pathname.startsWith(prefix + "/")) throw new Error("Path outside site.");
    const relativePath = pathname.slice(prefix.length);
    const file = resolve(root, relativePath === "/" ? "index.html" : "." + relativePath);
    if (file.startsWith(root + sep) && types[extname(file)] && (await stat(file)).isFile()) {
      response.writeHead(200, { "Content-Type": types[extname(file)], "X-Content-Type-Options": "nosniff" });
      if (request.method === "HEAD") response.end();
      else createReadStream(file).on("error", () => response.destroy()).pipe(response);
      return;
    }
  } catch {
    // Invalid or missing paths use the same response.
  }
  response.writeHead(404).end("Page not found.");
}

function serveStudio(request, response) {
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Security-Policy", "frame-ancestors 'none'");
  return serveSite(request, response, studioDist, "/manager/studio");
}

const port = Number(process.env.PORT ?? 4174);
const host = process.env.HOST ?? "127.0.0.1";
const server = createServer((request, response) => {
  handleBookings(request, response, () => serveSite(request, response)).catch(() => {
    if (response.headersSent) response.destroy();
    else response.writeHead(500).end("Server error.");
  });
});
server.listen(port, host, () => console.log(`Salt Glow is listening at http://${host}:${port}`));
