import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import healthRoutes from './routes/health.routes';
import todoRoutes from './routes/todo.routes';

export function createApp() {
  const app = express();

  app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));
  app.use(express.json());

  app.use('/health', healthRoutes);
  app.use('/api/todos', todoRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
