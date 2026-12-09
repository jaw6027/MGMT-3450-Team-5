# Salt Glow website

This standalone website is separate from the existing customer studio at the repository root. It has its own dependencies, source, tests, and build output. No root application or deployment workflow changes are needed. The existing GitHub Pages workflow continues to build the root project; it does not deploy this website.

## Run locally

Requires Node.js 22.13+ (use Node 24 for deployment).

```sh
cd salt-glow-website
npm ci
npm run dev
```

The website runs on port 5174, separate from the root application on port 5173.

```sh
npm run build
npm run preview -- --port 4174
```

Build output is in this folder's `dist/`. The development and preview servers save test bookings in memory. Restarting either server clears those bookings.

## Verify

```sh
npx playwright install chromium
npm test
```

With system Chromium available:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm test
```

Tests start their own server on port 5190 and cover navigation, images, service details, contact fields, confirmed bookings, manager access, retry handling, standing appointments, shopping notes, and responsive layouts.

## Downloadable preview

```sh
node scripts/export-preview.mjs
```

Open the generated `salt-glow-preview.html` in your browser. Images, fonts, styling, and interactions are embedded. The booking form runs as a demo and shows a preview receipt. Pass a destination filename to export elsewhere. Generated previews are ignored by Git.

## Confirmed appointments

Visitors enter their contact details, service, appointment date and time in Pacific Time, and any standing schedule or private shopping notes. The website displays a confirmation and booking reference after saving the record. If a booking needs to change, the manager contacts the customer by phone or email.

### Run the booking website

Run `npm ci` and `npm run build` at the repository root and again inside `salt-glow-website/`. Start the server from `salt-glow-website/`. Set `BOOKING_MANAGER_PASSWORD` to a strong password through the hosting environment, then start the server with `npm start`. The default listener is `127.0.0.1:4174`, configurable with `HOST` and `PORT`. Serve it at the root of an HTTPS site using the hosting provider’s HTTPS proxy.

Mount persistent storage and set `BOOKING_DATABASE` to an absolute file path on that volume. The default local path is `.bookings/appointments.sqlite`. Host the website and its booking API together. A static export can demonstrate booking but cannot accept real appointments.

The manager signs in as `manager` using the configured password. Open `/manager/studio/` for the Customer Studio and `/manager/bookings` for the original booking list. The staff studio automatically syncs website bookings into its Customers and Appointments screens. The list includes customer contact details, services, dates, standing schedules, and shopping notes. It marks bookings that share a start time. The manager reviews the list for conflicts, including overlapping services and recurring visits, and contacts customers directly when changes are needed.

## Email inquiries

The public Contact section has an inquiry form. Submissions are saved in the website database and appear under **Inquiries** in Customer Studio. Staff can read and reply to inquiries from there. The form works while the business is setting up an inbox.

When the owner has an inbox, configure these settings on the booking server and restart it:

- `INQUIRY_EMAIL_TO` is the owner’s business inbox.
- `INQUIRY_EMAIL_FROM` is an email address on a sending domain verified in Resend.
- `RESEND_API_KEY` is the server-side Resend credential.

New inquiries are forwarded to that inbox with the visitor’s address as the reply-to. If forwarding is unavailable, the inquiry remains in Customer Studio. The downloadable HTML preview demonstrates the form without submitting any messages.

## Assets

The supplied Salt Glow logo has a transparent background. Spa and service images are illustrative concepts, not verified photographs of the business or its equipment. Fonts are self-hosted; SIL Open Font License notices are included in `public/fonts/`.
