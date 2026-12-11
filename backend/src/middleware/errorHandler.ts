import { NextFunction, Request, Response } from 'express';
import { AppError } from './errors';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ error: { message: `Route ${req.method} ${req.originalUrl} not found` } });
}

// Express recognises error middleware by its 4 arguments - keep `_next` even though it is unused.
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { message: err.message, details: err.details } });
    return;
  }

  // Malformed JSON body (thrown by express.json())
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({ error: { message: 'Request body is not valid JSON' } });
    return;
  }

  console.error('Unhandled error:', err);
  res.status(500).json({ error: { message: 'Internal server error' } });
}
