import "./spa.css";
import { dashboardMarkup, initDashboard } from "./dashboard.js";
import { bindInquiryForm } from "./inquiry-form.js";
import { bookingClock, frequencies, isFutureBooking, referralSources, services, shoppingService } from "./booking-details.js";

// CSS background URLs must resolve from the page, including on project sites.
const image = (name) => new URL(`${import.meta.env.BASE_URL}images/spa/${name}`, document.baseURI).href;
const previewMode = location.protocol === "file:" || import.meta.env?.MODE === "github-pages";
const arrow =
  '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.3"/></svg>';
const socialProfiles = [
  {
    platform: "Instagram",
    handle: "@saltglow661",
    url: "https://www.instagram.com/saltglow661/",
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
  },
];
const logo = `<img class="brand-logo" src="${image("salt-glow-logo.png")}" alt="Salt Glow — Salt + Light Therapy" width="1254" height="1254">`;
const flower =
  '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><g stroke="currentColor" stroke-width=".7"><ellipse cx="50" cy="50" rx="16" ry="43"/><ellipse cx="50" cy="50" rx="16" ry="43" transform="rotate(45 50 50)"/><ellipse cx="50" cy="50" rx="16" ry="43" transform="rotate(90 50 50)"/><ellipse cx="50" cy="50" rx="16" ry="43" transform="rotate(135 50 50)"/><circle cx="50" cy="50" r="9"/></g></svg>';
document.documentElement.style.setProperty(
  "--ritual-image",
  `url("${image("rituals.webp")}")`,
);

document.querySelector("#app").innerHTML = `
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header">
  <a class="wordmark" href="#home" aria-label="Salt Glow home">${logo}</a>
  <nav class="desktop-nav" aria-label="Main navigation"><a class="active" href="#home">Home</a><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a><a href="#dashboard">Dashboard</a></nav>
  <div class="header-actions"><button class="button button-outline header-book" data-book>BOOK AN APPOINTMENT ${arrow}</button><button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><span></span><span></span></button></div>
  <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile navigation" hidden><a href="#home">Home</a><a href="#services">Services</a><a href="#about">About</a><a href="#contact">Contact</a><a href="#dashboard">Dashboard</a><button data-book>Book an appointment ${arrow}</button></nav>
</header>
<main id="main">
<div id="spa-content">
  <section class="hero" id="home" aria-labelledby="hero-title">
    <div class="hero-copy"><p class="eyebrow"><span></span> A LITTLE STILLNESS. A LITTLE SALT. A LOT OF YOU.</p><h1 id="hero-title">Elevate your<br><em>everyday.</em></h1><p class="hero-description">A Bakersfield wellness boutique with the hospitality of a luxury spa and the personal attention of a private stylist.</p><button class="button button-brown" data-book>BOOK AN APPOINTMENT ${arrow}</button><a class="hero-explore" href="#services"><span class="scroll-circle">↓</span> EXPLORE YOUR MOMENT</a><div class="hero-flower">${flower}</div></div>
    <div class="hero-visual"><img class="hero-image" src="${image("retreat.webp")}" alt="Warm travertine spa interior with a tranquil soaking pool, ivory linens, and candlelit alcoves" fetchpriority="high" width="1536" height="1024"><div class="image-wash"></div><div class="photo-caption"><span>A SOFTER PACE.<br>A DEEPER BREATH.</span><span class="caption-line"></span><span>SALT GLOW<br>THE ART OF WELLBEING</span></div><div class="hero-stamp"><span>PAUSE. BREATHE. BLOOM.</span>${logo}<small>FIND YOUR GLOW</small></div></div>
  </section>
  <div class="ritual-strip" aria-label="Our approach"><span>Thoughtful care</span><i>✧</i><span>Natural inspiration</span><i>✧</i><span>Space to slow down</span><i>✧</i><span>Made for your moment</span></div>
  <section class="intro section-wrap" id="about" aria-labelledby="intro-title"><div class="intro-label"><p class="eyebrow">WELCOME TO SALT GLOW</p><span class="little-sun">${logo}</span></div><div class="intro-body"><h2 id="intro-title">A peaceful retreat.<br>A return to <em>yourself.</em></h2><div class="intro-columns"><p>We believe feeling good begins with slowing down. With a love for natural textures, warm spaces, and meaningful care, Salt Glow is an invitation to reconnect with what matters.</p><p>From small moments of stillness to deeply personal rituals, discover a gentler way to care for yourself. Come as you are. Leave with a little more glow.</p></div><a class="text-link" href="#philosophy">THE SALT GLOW PHILOSOPHY ${arrow}</a></div></section>
  <section class="services section-wrap" id="services" aria-labelledby="services-title"><div class="section-top"><div><p class="eyebrow">CARE, CURATED FOR YOU</p><h2 id="services-title">Find your <em>ritual.</em></h2></div><p>However you choose to unwind,<br>there’s a moment here for you.</p></div><div class="service-grid">${services.map((s, i) => `<article class="service-card"><button class="service-image service-image-${i}" data-service="${i}" aria-label="Explore ${s.title}"><span class="service-number">0${i + 1}</span><span class="service-image-arrow">${arrow}</span></button><p class="eyebrow">${s.category}</p><h3><button class="service-title" data-service="${i}">${s.title}</button></h3><p class="service-description">${s.description}</p><button class="text-link" data-service="${i}">EXPLORE RITUAL ${arrow}</button></article>`).join("")}</div><p class="service-note">Your experience is personal. Our team will confirm current treatments and availability with you.</p></section>
  <section class="philosophy" id="philosophy"><div class="philosophy-image"><img src="${image("retreat.webp")}" alt="Natural stone, soft light, and a still pool in a tranquil spa concept" loading="lazy" width="1536" height="1024"><span class="image-label">INSPIRED BY NATURE. CENTERED ON YOU.</span></div><div class="philosophy-copy"><p class="eyebrow">THE SALT GLOW WAY</p><h2>Less rush.<br>More <em>ritual.</em></h2><p>Sometimes, the most restorative thing you can do is give yourself permission to pause.</p><p>Here, we’re inspired by the quiet beauty of nature. The warmth of stone. The softness of linen. The feeling of being cared for. Every detail invites you to be present.</p><a class="text-link" href="#contact">LET’S FIND YOUR MOMENT ${arrow}</a>${flower}</div></section>
  <section class="pause-note section-wrap"><span class="eyebrow">A GENTLE REMINDER</span><p>You don’t have to do more.<br>Sometimes, you just have to <em>be.</em></p><span class="small-star">✧</span></section>
  <section class="contact section-wrap" id="contact">
    <div><p class="eyebrow">YOUR NEXT MOMENT STARTS HERE</p><h2>A little time.<br><em>Just for you.</em></h2><p>Let the world wait a little. We’d love to help you find your perfect pause.</p><button class="button button-brown" data-book>BOOK AN APPOINTMENT ${arrow}</button></div>
    <section class="contact-details" aria-labelledby="connect-title">
      <span class="little-sun">${logo}</span>
      <h3 id="connect-title">Connect with us</h3>
      <p>Follow Salt Glow or <a class="inquiry-link" href="#email-inquiry">send us an email inquiry</a>.</p>
      <ul class="social-links" role="list">
        ${socialProfiles.map(({ platform, handle, url, icon }) => `<li><a class="social-link" href="${url}" target="_blank" rel="noopener noreferrer">
          ${icon}<span><strong>${platform}</strong><small>${handle}</small></span>
          <span class="sr-only"> (opens in a new tab)</span>
        </a></li>`).join("")}
      </ul>
      <p class="contact-fine">Our manager will contact you directly if there’s a scheduling issue.</p>
      <a class="text-link studio-link" href="#dashboard">Explore the dashboard <span aria-hidden="true">→</span></a>
    </section>
    <section class="email-inquiry" id="email-inquiry" aria-labelledby="inquiry-title">
      <h3 id="inquiry-title">Send an email inquiry</h3>
      <form id="inquiry-form" aria-labelledby="inquiry-title">
        <p class="inquiry-help" id="inquiry-help">Leave your email address so the Salt Glow team can reply.</p>
        <fieldset aria-describedby="inquiry-help">
          <legend class="sr-only">Inquiry details</legend>
          <div class="form-row">
            <label>Name<input name="name" autocomplete="name" required maxlength="100"></label>
            <label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
          </div>
          <label>Message<textarea name="message" rows="5" required maxlength="2000"></textarea></label>
          <button type="submit" class="button button-brown">SEND INQUIRY ${arrow}</button>
        </fieldset>
        <p class="inquiry-status" role="status"></p>
      </form>
    </section>
  </section>
</div>
${dashboardMarkup}
</main>
<footer class="site-footer"><div class="footer-top"><a class="wordmark" href="#home" aria-label="Salt Glow home">${logo}</a><p>A softer pace. A warmer welcome.<br>A little more glow.</p><a class="back-top" href="#home">BACK TO TOP <span>↑</span></a></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Salt Glow. All rights reserved.</span><span>Made for moments of wellbeing.</span></div><p class="concept-note">Spa imagery is illustrative. Contact our team with questions about services.</p></footer>
<dialog class="booking-dialog" id="booking-dialog" aria-labelledby="booking-title"><button class="dialog-close" aria-label="Close appointment planner">×</button><div id="booking-content"></div></dialog>
<dialog class="ritual-dialog" id="ritual-dialog" aria-labelledby="ritual-title"><button class="dialog-close" aria-label="Close ritual details">×</button><div id="ritual-content"></div></dialog>
<div class="spa-toast" role="status" aria-live="polite"></div>`;

bindInquiryForm(document.querySelector("#inquiry-form"), previewMode);

const bookingDialog = document.querySelector("#booking-dialog");
const ritualDialog = document.querySelector("#ritual-dialog");
const dialogTriggers = new WeakMap();
const bookingAttempts = new WeakMap();
function showDialog(dialog, trigger = document.activeElement) {
  dialogTriggers.set(dialog, trigger);
  dialog.showModal();
  document.body.classList.add("dialog-open");
}
for (const dialog of [bookingDialog, ritualDialog]) {
  dialog
    .querySelector(".dialog-close")
    .addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog && !dialog.querySelector("form[aria-busy=true]")) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) {
      document.body.classList.remove("dialog-open");
      dialogTriggers.get(dialog)?.focus();
    }
  });
}
function openBooking(service = "") {
  const trigger = ritualDialog.open
    ? dialogTriggers.get(ritualDialog)
    : document.activeElement;
  if (ritualDialog.open) ritualDialog.close();
  document.querySelector("#booking-content").innerHTML = `
    <p class="eyebrow">MAKE ROOM FOR YOU</p>
    <h2 id="booking-title">Plan your <em>pause.</em></h2>
    <p class="dialog-intro">Choose a service and tell us how we can personalize your visit. Our team will contact you with location details or any scheduling changes.</p>
    <form id="appointment-form">
      <fieldset class="booking-section"><legend>Guest information</legend>
        <div class="form-row">
          <label for="first-name">First name<input id="first-name" name="firstName" autocomplete="given-name" required maxlength="80"></label>
          <label for="last-name">Last name<input id="last-name" name="lastName" autocomplete="family-name" required maxlength="80"></label>
        </div>
        <label for="booking-phone">Phone number<input id="booking-phone" type="tel" inputmode="tel" name="phone" autocomplete="tel" placeholder="(555) 123-4567" required maxlength="40"></label>
        <label for="booking-email">Email<input id="booking-email" type="email" name="email" autocomplete="email" placeholder="you@example.com" required maxlength="254"></label>
      </fieldset>
      <fieldset class="booking-section"><legend>Your appointment</legend>
        <label for="booking-service">Service<select id="booking-service" name="service" required><option value="">Choose your service</option>${services.map(s => `<option${s.title === service ? " selected" : ""}>${s.title}</option>`).join("")}</select></label>
        <div class="shopping-fields" id="shopping-fields" hidden>
          <label for="shopping-comments">Occasion or style you’re shopping for<textarea id="shopping-comments" name="shoppingComments" rows="3" maxlength="1000" placeholder="Tell us about the occasion, styles, colors, or pieces you’d love to explore." aria-describedby="shopping-help" disabled></textarea></label>
          <p class="field-help" id="shopping-help">Help us pull options before you arrive. If you’re unsure, let us know you’d like some inspiration.</p>
        </div>
        <div class="form-row">
          <label for="booking-date">Appointment date<input id="booking-date" type="date" name="date" min="${bookingClock().slice(0, 10)}" required></label>
          <label for="booking-time">Appointment time<input id="booking-time" type="time" name="time" required></label>
        </div>
        <p class="field-help">Appointment times are in Pacific Time.</p>
      </fieldset>
      <fieldset class="booking-section"><legend>Make it yours</legend>
        <label for="appointment-preferences">Appointment preferences (optional)<textarea id="appointment-preferences" name="appointmentPreferences" rows="3" maxlength="500" aria-describedby="appointment-preferences-help"></textarea></label>
        <p class="field-help" id="appointment-preferences-help">Share anything that would make this visit more comfortable, such as a quiet session, lighting preferences, or a special occasion.</p>
      </fieldset>
      <div class="standing-option">
        <label class="checkbox-label" for="standing-appointment"><input id="standing-appointment" type="checkbox" name="standing" aria-controls="standing-fields" aria-describedby="standing-help"><span>Make this a standing appointment</span></label>
        <p class="field-help" id="standing-help">Book a recurring visit at the same time.</p>
        <div id="standing-fields" hidden>
          <label for="booking-frequency">How often?<select id="booking-frequency" name="frequency" required disabled>${Object.entries(frequencies).map(([value, label]) => `<option value="${value}">${label}</option>`).join("")}</select></label>
          <p class="field-help">The date above is your first visit. Our manager will contact you if any recurring visits need to change.</p>
        </div>
      </div>
      <fieldset class="booking-section"><legend>How you found us</legend>
        <label for="referral-source">How did you hear about us? (optional)<select id="referral-source" name="referralSource"><option value="">Select an option</option>${referralSources.map(source => `<option>${source}</option>`).join("")}</select></label>
      </fieldset>
      <button class="button button-brown" type="submit">CONFIRM BOOKING ${arrow}</button>
      <p class="form-fine">Salt Glow uses your contact details to manage your booking and your preferences to prepare for your visit.</p>
      <p id="booking-status" role="alert" hidden></p>
    </form>`;
  const form = document.querySelector("#appointment-form");
  const updateShopping = () => {
    const isShopping = form.elements.service.value === shoppingService;
    document.querySelector("#shopping-fields").hidden = !isShopping;
    form.elements.shoppingComments.disabled = !isShopping;
    form.elements.shoppingComments.required = isShopping;
  };
  form.elements.service.addEventListener("change", updateShopping);
  updateShopping();
  form.elements.standing.addEventListener("change", () => {
    const standing = form.elements.standing.checked;
    document.querySelector("#standing-fields").hidden = !standing;
    form.elements.frequency.disabled = !standing;
  });
  form.addEventListener("input", () => {
    for (const field of [form.elements.firstName, form.elements.lastName, form.elements.phone, form.elements.date, form.elements.time, form.elements.shoppingComments]) field.setCustomValidity("");
  });
  if (previewMode) {
    form.querySelector(".form-fine").textContent = "Preview only. No appointment will be booked and no details will be sent.";
  }
  form.addEventListener("submit", confirmBooking);
  showDialog(bookingDialog, trigger);
}
async function confirmBooking(e) {
  e.preventDefault();
  const form = e.currentTarget;
  if (form.getAttribute("aria-busy") === "true") return;
  for (const field of [form.elements.firstName, form.elements.lastName, form.elements.shoppingComments]) {
    if (!field.disabled && field.required && !field.value.trim()) {
      field.setCustomValidity("Please enter a response.");
      field.reportValidity();
      return;
    }
  }
  const phoneDigits = form.elements.phone.value.replace(/\D/g, "");
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    form.elements.phone.setCustomValidity("Please enter a phone number with 7 to 15 digits, including a country code if needed.");
    form.elements.phone.reportValidity();
    return;
  }
  if (!isFutureBooking(form.elements.date.value, form.elements.time.value)) {
    form.elements.time.setCustomValidity("Please choose a future date and time.");
    form.elements.time.reportValidity();
    return;
  }
  const details = Object.fromEntries(new FormData(form));
  delete details.standing;
  const signature = JSON.stringify(details);

  const status = form.querySelector("#booking-status");
  const submit = form.querySelector('button[type="submit"]');
  status.hidden = true;
  form.setAttribute("aria-busy", "true");
  for (const control of form.querySelectorAll(":enabled")) {
    if (control.matches("input, select, textarea, button")) {
      control.disabled = true;
      control.dataset.bookingSubmitting = "";
    }
  }
  const preventClose = (event) => event.preventDefault();
  const closeButton = bookingDialog.querySelector(".dialog-close");
  closeButton.disabled = true;
  bookingDialog.addEventListener("cancel", preventClose);
  submit.textContent = "Confirming…";
  try {
    let reference = "PREVIEW";
    if (!previewMode) {
      let attempt = bookingAttempts.get(form);
      if (attempt?.signature !== signature) {
        attempt = { id: crypto.randomUUID(), signature };
        bookingAttempts.set(form, attempt);
      }
      const response = await fetch(new URL("./api/bookings", document.baseURI), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...details, id: attempt.id }),
      });
      if (!response.ok) throw new Error("Booking could not be saved.");
      const result = await response.json();
      if (result.reference !== attempt.id) throw new Error("Booking receipt was missing.");
      reference = result.reference;
    }
    showBookingConfirmation(details, reference, previewMode);
  } catch {
    status.textContent = "We couldn’t confirm your booking. Your details are still here. Please try again.";
    status.hidden = false;
  } finally {
    form.removeAttribute("aria-busy");
    for (const control of form.querySelectorAll("[data-booking-submitting]")) {
      control.disabled = false;
      delete control.dataset.bookingSubmitting;
    }
    submit.innerHTML = `CONFIRM BOOKING ${arrow}`;
    closeButton.disabled = false;
    bookingDialog.removeEventListener("cancel", preventClose);
  }
}

function showBookingConfirmation({ service, date, time, frequency }, reference, preview) {
  const heading = preview ? "Booking preview complete" : "Your appointment is booked!";
  const message = preview
    ? "This preview didn’t save or send an appointment."
    : "If there’s a scheduling issue, our manager will contact you directly by phone or email.";
  const content = bookingDialog.querySelector("#booking-content");
  content.innerHTML = `<span class="confirmation-sun">${logo}</span>
    <h2 id="booking-title" tabindex="-1">${heading}</h2>
    <p class="dialog-intro">${message}</p>
    <dl class="booking-receipt">
      <dt>Service</dt><dd data-confirmed-service></dd>
      <dt>When</dt><dd data-confirmed-time></dd>
      <dt>Schedule</dt><dd data-confirmed-schedule></dd>
      <dt>Booking reference</dt><dd data-confirmed-reference></dd>
    </dl>
    <button class="button button-brown" id="booking-done">DONE ${arrow}</button>`;
  const appointment = new Date(`${date}T${time}:00Z`);
  const formatted = new Intl.DateTimeFormat(undefined, {
    dateStyle: "full", timeStyle: "short", timeZone: "UTC",
  }).format(appointment);
  content.querySelector("[data-confirmed-service]").textContent = service;
  content.querySelector("[data-confirmed-time]").textContent = `${formatted} Pacific Time`;
  content.querySelector("[data-confirmed-schedule]").textContent = frequencies[frequency] ?? "One-time appointment";
  content.querySelector("[data-confirmed-reference]").textContent = reference;
  content.querySelector("#booking-done").addEventListener("click", () => bookingDialog.close());
  content.querySelector("#booking-title").focus();
}
document.querySelectorAll("[data-book]").forEach((b) =>
  b.addEventListener("click", () => {
    closeMenu();
    openBooking();
  }),
);
document.querySelectorAll("[data-service]").forEach((b) =>
  b.addEventListener("click", () => {
    const i = Number(b.dataset.service),
      s = services[i];
    document.querySelector("#ritual-content").innerHTML =
      `<div class="ritual-detail-image service-image-${i}"></div><div class="ritual-detail-copy"><p class="eyebrow">${s.category}</p><h2 id="ritual-title">${s.title}</h2><p>${s.detail}</p><p class="ritual-fine">Contact our team with questions about treatments, duration, or pricing.</p><button class="button button-brown" id="book-ritual">BOOK AN APPOINTMENT ${arrow}</button></div>`;
    document
      .querySelector("#book-ritual")
      .addEventListener("click", () => openBooking(s.title));
    showDialog(ritualDialog);
  }),
);
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
function closeMenu() {
  mobileNav.hidden = true;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
}
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute(
    "aria-label",
    open ? "Close navigation" : "Open navigation",
  );
  mobileNav.hidden = !open;
});
mobileNav
  .querySelectorAll("a")
  .forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !mobileNav.hidden) {
    closeMenu();
    menuToggle.focus();
  }
});
matchMedia("(min-width: 761px)").addEventListener("change", (e) => {
  if (e.matches) closeMenu();
});
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(
      ".intro, .section-top, .service-card, .philosophy-copy, .pause-note, .contact",
    )
    .forEach((el) => {
      el.classList.add("reveal");
      observer.observe(el);
    });
  const navObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting && location.hash !== "#dashboard")
          document
            .querySelectorAll(".desktop-nav a")
            .forEach((a) =>
              a.classList.toggle("active", a.hash === `#${entry.target.id}`),
            );
      }),
    { rootMargin: "-15% 0px -60% 0px" },
  );
  ["home", "services", "about", "contact"].forEach((id) =>
    navObserver.observe(document.getElementById(id)),
  );
}

initDashboard(showDialog);
