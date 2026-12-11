import { Router } from 'express';
import { checkConnection } from '../config/database';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();

// Liveness: "is the process up?" - does NOT touch the database.
router.get('/', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

// Readiness: "can the app serve traffic?" - checks the database connection.
router.get(
  '/ready',
  asyncHandler(async (_req, res) => {
    try {
      await checkConnection();
      res.status(200).json({ status: 'ready', database: 'up' });
    } catch (err) {
      console.error('Readiness check failed:', err);
      res.status(503).json({ status: 'not ready', database: 'down' });
    }
  }),
);

export default router;
