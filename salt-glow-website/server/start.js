import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createBookingHandler } from "./bookings.js";

const managerPassword = process.env.BOOKING_MANAGER_PASSWORD;
if (!managerPassword) throw new Error("Set BOOKING_MANAGER_PASSWORD before starting the booking server.");

const dist = fileURLToPath(new URL("../dist", import.meta.url));
const database = process.env.BOOKING_DATABASE ?? fileURLToPath(new URL("../.bookings/appointments.sqlite", import.meta.url));
if (database === ":memory:" || resolve(database).startsWith(dist + sep)) {
  throw new Error("BOOKING_DATABASE must point to a persistent file outside dist.");
}
process.umask(0o077);
const handleBookings = createBookingHandler({ database, managerPassword });
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".png": "image/png", ".webp": "image/webp",
  ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};

async function serveSite(request, response) {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const file = resolve(dist, pathname === "/" ? "index.html" : "." + pathname);
    if (file.startsWith(dist + sep) && types[extname(file)] && (await stat(file)).isFile()) {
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

const port = Number(process.env.PORT ?? 4174);
const host = process.env.HOST ?? "127.0.0.1";
const server = createServer((request, response) => {
  handleBookings(request, response, () => serveSite(request, response)).catch(() => {
    if (response.headersSent) response.destroy();
    else response.writeHead(500).end("Server error.");
  });
});
server.listen(port, host, () => console.log(`Salt Glow is listening at http://${host}:${port}`));
