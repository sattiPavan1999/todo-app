import { Router } from 'express';
import * as controller from '../controllers/todo.controller';
import { asyncHandler } from '../middleware/asyncHandler';
import { validate } from '../middleware/validate';
import {
  createTodoSchema,
  idParamsSchema,
  listQuerySchema,
  updateStatusSchema,
  updateTodoSchema,
} from '../validators/todo.validator';

const router = Router();

router.get('/', validate(listQuerySchema, 'query'), asyncHandler(controller.listTodos));
router.post('/', validate(createTodoSchema), asyncHandler(controller.createTodo));
router.get('/:id', validate(idParamsSchema, 'params'), asyncHandler(controller.getTodo));
router.put(
  '/:id',
  validate(idParamsSchema, 'params'),
  validate(updateTodoSchema),
  asyncHandler(controller.updateTodo),
);
router.patch(
  '/:id/status',
  validate(idParamsSchema, 'params'),
  validate(updateStatusSchema),
  asyncHandler(controller.updateTodoStatus),
);
router.delete('/:id', validate(idParamsSchema, 'params'), asyncHandler(controller.deleteTodo));

export default router;
