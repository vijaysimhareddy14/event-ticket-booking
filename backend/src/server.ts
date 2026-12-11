import 'dotenv/config';
import { createApp } from './app';
import { loadConfig } from './config';
import { createDatabase } from './db/database';

const config = loadConfig();
const db = createDatabase(config.databasePath);
const app = createApp({ db, jwtSecret: config.jwtSecret, jwtExpiresIn: config.jwtExpiresIn, corsOrigin: config.corsOrigin });

app.listen(config.port, () => {
  console.log(`Event Ticket Booking API running on http://localhost:${config.port}`);
});
