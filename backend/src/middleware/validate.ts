import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppError } from './errors';

type Source = 'body' | 'params' | 'query';

/**
 * Validates part of the request with a Zod schema.
 * On success, body/params are replaced with the parsed (trimmed, typed) values.
 * On failure, responds 400 with a list of problems (via the error handler).
 */
export function validate(schema: ZodType, source: Source = 'body') {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new AppError(400, 'Validation failed', details));
    }
    // req.query is read-only in Express 5, so we only overwrite body and params.
    if (source !== 'query') {
      (req as unknown as Record<string, unknown>)[source] = result.data;
    }
    next();
  };
}
