import { defineConfig } from 'vite';
import { createBookingHandler } from './server/bookings.js';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'salt-glow-bookings',
    configureServer(server) {
      server.middlewares.use(createBookingHandler({ managerPassword: process.env.BOOKING_MANAGER_PASSWORD }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createBookingHandler({ managerPassword: process.env.BOOKING_MANAGER_PASSWORD }));
    },
  }],
});
