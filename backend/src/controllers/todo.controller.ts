import { Request, Response } from 'express';
import * as todoService from '../services/todo.service';
import { TodoStatus } from '../types/todo';

// Controllers translate HTTP <-> service calls. Input is already validated by middleware.

export async function listTodos(req: Request, res: Response): Promise<void> {
  const status = req.query.status as TodoStatus | undefined;
  const todos = await todoService.listTodos(status);
  res.status(200).json({ data: todos });
}

export async function getTodo(req: Request, res: Response): Promise<void> {
  const todo = await todoService.getTodo(req.params.id as string);
  res.status(200).json({ data: todo });
}

export async function createTodo(req: Request, res: Response): Promise<void> {
  const todo = await todoService.createTodo(req.body);
  res.status(201).json({ data: todo });
}

export async function updateTodo(req: Request, res: Response): Promise<void> {
  const todo = await todoService.updateTodo(req.params.id as string, req.body);
  res.status(200).json({ data: todo });
}

export async function updateTodoStatus(req: Request, res: Response): Promise<void> {
  const todo = await todoService.setTodoStatus(req.params.id as string, req.body.status);
  res.status(200).json({ data: todo });
}

export async function deleteTodo(req: Request, res: Response): Promise<void> {
  await todoService.deleteTodo(req.params.id as string);
  res.status(204).send();
}
