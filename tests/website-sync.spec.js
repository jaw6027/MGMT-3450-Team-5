import { expect, test } from '@playwright/test';

test('website bookings link by email and retry safely after an interrupted import', async ({ page }) => {
  await page.goto('/');
  const result = await page.evaluate(async () => {
    const { importWebsiteBookings } = await import('/src/website-sync.js');
    const { appointmentsStorageKey } = await import('/src/appointments-storage.js');
    const existing = {
      id: 'studio-contact',
      name: 'Existing customer',
      email: 'guest@example.com',
      phone: '6615550000',
      notes: 'Keep the staff notes.',
      consent: true,
    };
    let contacts = [existing];
    const firstBooking = {
      reference: 'f22277c8-22d0-4bc2-9e81-68a5f3bf45e7',
      firstName: 'Online',
      lastName: 'Guest',
      email: 'GUEST@example.com',
      phone: '6615550123',
      service: 'Private Shopping Experience',
      date: '2030-01-12',
      time: '13:15',
      frequency: 'fortnightly',
      shoppingComments: 'Bring options in blue.',
    };
    const bookings = [firstBooking, {
      ...firstBooking,
      reference: 'ec95b43e-821f-4d3b-9c26-fac77e049db9',
      email: 'new@example.com',
    }];
    const refreshCounts = [];
    const sync = () => importWebsiteBookings(bookings, {
      contacts,
      saveContacts(next) {
        contacts = next;
        return true;
      },
      refreshAppointments(store, count) {
        refreshCounts.push(count);
      },
    });
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === appointmentsStorageKey) throw new Error('Temporary storage failure');
      return setItem.call(this, key, value);
    };
    const initial = sync();
    Storage.prototype.setItem = setItem;
    const retry = sync();
    const repeat = sync();
    const store = JSON.parse(localStorage.getItem(appointmentsStorageKey));
    return { contacts, existing, initial, retry, repeat, refreshCounts, store };
  });

  expect(result).toMatchObject({ initial: false, retry: true, repeat: true, refreshCounts: [2] });
  expect(result.contacts).toHaveLength(2);
  expect(result.contacts[0]).toEqual(result.existing);
  expect(result.contacts[1]).toMatchObject({ email: 'new@example.com', consent: false, source: 'Website' });
  expect(result.store.dates['2030-01-12']).toMatchObject([
    { customerId: 'studio-contact', status: 'Confirmed', standing: 'Every two weeks', summary: 'Bring options in blue.' },
    { customerId: result.contacts[1].id, status: 'Confirmed' },
  ]);
});
