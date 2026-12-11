/**
 * Creates an admin account (from ADMIN_EMAIL / ADMIN_PASSWORD) and a few sample events.
 * Safe to run more than once: existing records are left alone.
 *
 *   npm run seed
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { loadConfig } from '../src/config';
import { createDatabase } from '../src/db/database';
import { EventRepository } from '../src/repositories/eventRepository';
import { UserRepository } from '../src/repositories/userRepository';
import type { EventInput } from '../src/validation/eventSchemas';

const daysFromNow = (days: number, hour: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
};

const sampleEvents: EventInput[] = [
  { code: 'SUNBURN-HYD', name: 'Sunburn Arena', venue: 'Gachibowli Stadium, Hyderabad', category: 'concert', dateTime: daysFromNow(12, 13), price: 2499, seatsAvailable: 250 },
  { code: 'DEVFEST-26', name: 'DevFest Hyderabad', venue: 'HICC, Hyderabad', category: 'conference', dateTime: daysFromNow(20, 4), price: 799, seatsAvailable: 400 },
  { code: 'IPL-SRH-CSK', name: 'SRH vs CSK', venue: 'Rajiv Gandhi Stadium, Hyderabad', category: 'sports', dateTime: daysFromNow(35, 14), price: 1800, seatsAvailable: 3 },
  { code: 'HAMLET-BLR', name: 'Hamlet - Ranga Shankara', venue: 'Ranga Shankara, Bengaluru', category: 'theatre', dateTime: daysFromNow(8, 13), price: 450, seatsAvailable: 0 },
  { code: 'AI-SUMMIT-BLR', name: 'Applied AI Summit', venue: 'BIEC, Bengaluru', category: 'conference', dateTime: daysFromNow(45, 4), price: 3500, seatsAvailable: 150 },
  { code: 'PRATEEK-KUHAD', name: 'Prateek Kuhad Live', venue: 'Phoenix Marketcity, Mumbai', category: 'concert', dateTime: daysFromNow(27, 14), price: 1999, seatsAvailable: 120 },
];

async function main() {
  const config = loadConfig();
  const db = createDatabase(config.databasePath);
  const users = new UserRepository(db);
  const events = new EventRepository(db);

  const email = (process.env.ADMIN_EMAIL ?? 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? 'Admin@123';
  if (!users.findByEmail(email)) {
    users.create({ name: 'Admin', email, passwordHash: await bcrypt.hash(password, 10), role: 'admin' });
    console.log(`Created admin ${email}`);
  }

  for (const event of sampleEvents) {
    if (!events.findByCode(event.code)) {
      events.create(event);
      console.log(`Added event ${event.code}`);
    }
  }
  console.log('Seeding done.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
