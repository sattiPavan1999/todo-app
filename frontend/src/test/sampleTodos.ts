import type { Todo } from "../types/todo";

export const olderTodo: Todo = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1",
  title: "Buy milk",
  description: "2 liters",
  isCompleted: false,
  createdAt: "2026-01-01T08:00:00.000Z",
  priority: "High",
};

export const newerTodo: Todo = {
  id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2",
  title: "Write tests",
  description: null,
  isCompleted: true,
  createdAt: "2026-06-15T12:30:00.000Z",
  priority: "Low",
};

export const sampleTodos: Todo[] = [newerTodo, olderTodo];
