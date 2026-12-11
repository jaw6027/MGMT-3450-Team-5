export const services = [
  {
    title: "LightStim Red Light Therapy Session",
    category: "LIGHT & UNWIND",
    description: "Settle in for a quiet moment under the warm glow of LightStim red light.",
    detail: "Make time for a LightStim Red Light Therapy Session in a calm, welcoming setting. Our team will explain the experience, answer your questions, and confirm session details before your appointment.",
  },
  {
    title: "Salt Cave Therapy Session",
    category: "SALT & STILLNESS",
    description: "Step into a tranquil salt cave and give yourself permission to slow down.",
    detail: "Take a peaceful pause with a Salt Cave Therapy Session. Relax in a salt-inspired environment, enjoy the softer pace, and ask our team what to expect and how to prepare for your visit.",
  },
  {
    title: "Private Shopping Experience",
    category: "DISCOVER & DELIGHT",
    description: "Discover thoughtful finds with personal attention and time to explore at your own pace.",
    detail: "Enjoy a Private Shopping Experience with personal attention from the Salt Glow team. Browse available clothing, accessories, and wellness-inspired finds in a relaxed setting. Ask us about current selections and appointment availability.",
  },
];

export const referralSources = [
  "Instagram",
  "Other social media",
  "Friend or family",
  "Online search",
  "Local event or business",
  "Other",
];

export const shoppingService = "Private Shopping Experience";
export const frequencies = {
  weekly: "Every week",
  fortnightly: "Every two weeks",
  "four-weekly": "Every four weeks",
  monthly: "Every month (same date)",
};

const businessClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export function bookingClock(now = new Date()) {
  const parts = Object.fromEntries(businessClock.formatToParts(now).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

export function isFutureBooking(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return false;
  const calendarDate = new Date(date + "T00:00:00Z");
  return Number.isFinite(calendarDate.getTime())
    && calendarDate.toISOString().slice(0, 10) === date
    && date + "T" + time > bookingClock();
}
