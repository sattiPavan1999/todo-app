import * as todoRepository from '../repositories/todo.repository';
import { NotFoundError } from '../middleware/errors';
import { CreateTodoInput, Todo, TodoStatus, UpdateTodoInput } from '../types/todo';

// Business rules live here. The service knows nothing about HTTP (req/res).

export function listTodos(status?: TodoStatus): Promise<Todo[]> {
  return todoRepository.findAll(status);
}

export async function getTodo(id: string): Promise<Todo> {
  const todo = await todoRepository.findById(id);
  if (!todo) throw new NotFoundError(`Todo ${id} not found`);
  return todo;
}

export function createTodo(input: CreateTodoInput): Promise<Todo> {
  return todoRepository.create(input);
}

export async function updateTodo(id: string, input: UpdateTodoInput): Promise<Todo> {
  const todo = await todoRepository.update(id, input);
  if (!todo) throw new NotFoundError(`Todo ${id} not found`);
  return todo;
}

export function setTodoStatus(id: string, status: TodoStatus): Promise<Todo> {
  return updateTodo(id, { status });
}

export async function deleteTodo(id: string): Promise<void> {
  const deleted = await todoRepository.remove(id);
  if (!deleted) throw new NotFoundError(`Todo ${id} not found`);
}
