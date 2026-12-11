import { z } from 'zod';

export const statusSchema = z.enum(['PENDING', 'COMPLETED']);

export const idParamsSchema = z.object({
  id: z.string().uuid('id must be a valid UUID'),
});

export const listQuerySchema = z.object({
  status: statusSchema.optional(),
});

const title = z.string().trim().min(1, 'title is required').max(200, 'title must be at most 200 characters');
const description = z.string().trim().max(2000, 'description must be at most 2000 characters').nullable();

export const createTodoSchema = z.object({
  title,
  description: description.optional(),
  status: statusSchema.optional(),
});

// PUT / update: every field optional, but at least one must be present.
export const updateTodoSchema = z
  .object({
    title: title.optional(),
    description: description.optional(),
    status: statusSchema.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, {
    message: 'Provide at least one field to update',
  });

export const updateStatusSchema = z.object({
  status: statusSchema,
});
