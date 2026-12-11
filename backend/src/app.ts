import express from 'express';
import cors from 'cors';

/**
 * Builds the Express application.
 * Kept separate from server.ts so tests can exercise the app without opening a port.
 */
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  return app;
}
