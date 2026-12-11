import { appointmentIds, normalizeAppointment } from './appointments-model.js';
import { readAppointmentStore, saveAppointmentStore } from './appointments-storage.js';

const services = new Map([
  ['Salt Cave Therapy Session', 'Salt Cave Session'],
  ['LightStim Red Light Therapy Session', 'LightStim Red Light Session'],
  ['Private Shopping Experience', 'Private Shopping Experience'],
]);
const frequencies = new Map([
  ['weekly', 'Every week'],
  ['fortnightly', 'Every two weeks'],
  ['four-weekly', 'Every four weeks'],
  ['monthly', 'Every month'],
]);
const emailKey = email => typeof email === 'string' ? email.trim().toLowerCase() : '';
const referencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isWebsiteAppointment = appointment => appointment.id.startsWith('website-');

export function startWebsiteSync({ apply, onInquiries, onStatus }) {
  let loading = false;
  async function refresh() {
    if (loading || document.hidden) return;
    loading = true;
    try {
      const response = await fetch('./api/bookings', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
      if (!response.ok) throw new Error('Website bookings are unavailable.');
      const { bookings, inquiries = [] } = await response.json();
      if (!Array.isArray(bookings)) throw new Error('Website booking response was invalid.');
      if (Array.isArray(inquiries)) onInquiries(inquiries);
      onStatus(await apply(bookings) ? 'Website bookings and inquiries sync automatically.' : 'Website bookings couldn’t be saved in this browser. Retrying automatically.');
    } catch {
      onStatus('Website sync is unavailable. Retrying automatically.');
    } finally {
      loading = false;
    }
  }
  document.addEventListener('visibilitychange', refresh);
  window.setInterval(refresh, 5000);
  refresh();
}

export function importWebsiteBookings(bookings, { contacts, saveContacts, refreshAppointments }) {
  const { store, warning } = readAppointmentStore();
  if (warning) return false;
  const importedReferences = new Set(store.websiteBookings);
  const occupied = appointmentIds(store);
  let nextContacts = contacts;
  let imported = 0;
  for (const booking of bookings) {
    if (!booking || typeof booking.reference !== 'string' || !referencePattern.test(booking.reference)) continue;
    const { reference, date, time, service, email, phone, firstName, lastName, frequency, shoppingComments, appointmentPreferences, referralSource } = booking;
    const emailAddress = emailKey(email);
    const id = 'website-' + reference;
    if (importedReferences.has(reference) || occupied.has(id) || !emailAddress
        || typeof firstName !== 'string' || typeof lastName !== 'string' || typeof phone !== 'string') continue;

    const name = `${firstName} ${lastName}`.trim();
    const matching = nextContacts.filter(contact => typeof contact?.id === 'string' && emailKey(contact.email) === emailAddress);
    // A website-created record with this email is already linked. If manual
    // records share an address, keep them intact and use one website record.
    const existing = matching.find(contact => contact.id.startsWith('website-customer-'))
      ?? (matching.length === 1 ? matching[0] : undefined);
    const customerId = existing?.id ?? 'website-customer-' + reference;
    const shopping = typeof shoppingComments === 'string' ? shoppingComments.trim().slice(0, 1000) : '';
    const preferences = typeof appointmentPreferences === 'string' ? appointmentPreferences.trim().slice(0, 500) : '';
    const source = typeof referralSource === 'string' ? referralSource.trim().slice(0, 80) : '';
    const appointment = normalizeAppointment({
      id, guest: name.slice(0, 100), date, time, service: services.get(service), status: 'Confirmed',
      firstVisit: !existing, standing: frequencies.get(frequency) ?? '',
      summary: (preferences || shopping).slice(0, 150) || 'Booked on the spa website',
      notes: [
        shopping,
        preferences && `Appointment preferences: ${preferences}`,
        source && `Heard about Salt Glow through: ${source}`,
        `Booking reference: ${reference}`,
        `Booking contact: ${phone} · ${email}`,
      ].filter(Boolean).join('\n'),
      preparationNeeded: Boolean(preferences || shopping), prepared: false, customerId,
    }, date);
    if (!appointment) continue;

    if (!existing) {
      nextContacts = [...nextContacts, {
        id: customerId, name, email, phone, interest: appointment.service,
        source: 'Website', stage: 'Customer', consent: false, notes: '',
      }];
    } else if (!existing.phone) {
      nextContacts = nextContacts.map(contact => contact === existing ? { ...existing, phone } : contact);
    }
    (store.dates[date] ||= []).push(appointment);
    importedReferences.add(reference);
    occupied.add(id);
    imported++;
  }

  if (!imported) return true;
  // Save customer links first. If saving appointments fails, the next poll
  // finds the same contacts by email and can safely finish the import.
  if (nextContacts !== contacts && !saveContacts(nextContacts)) return false;
  store.websiteBookings = [...importedReferences];
  if (!saveAppointmentStore(store)) return false;
  refreshAppointments(store, imported);
  return true;
}
