import { Todo, TodoInput, TodoStatus } from '../types/todo';

// Set in frontend/.env (VITE_API_BASE_URL). It is baked in at build time and visible in the browser,
// so it must only ever contain a public URL - never secrets or database credentials.
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api').replace(/\/$/, '');

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
  } catch {
    throw new Error(`Cannot reach the API at ${API_BASE_URL}. Is the backend running?`);
  }

  if (response.status === 204) return undefined as T;

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const details = body?.error?.details as { message: string }[] | undefined;
    const message = details?.length ? details.map((d) => d.message).join(', ') : body?.error?.message;
    throw new Error(message ?? `Request failed (${response.status})`);
  }
  return body.data as T;
}

export const todoApi = {
  list: () => request<Todo[]>('/todos'),
  create: (input: TodoInput) => request<Todo>('/todos', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: TodoInput) =>
    request<Todo>(`/todos/${id}`, { method: 'PUT', body: JSON.stringify(input) }),
  setStatus: (id: string, status: TodoStatus) =>
    request<Todo>(`/todos/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: (id: string) => request<void>(`/todos/${id}`, { method: 'DELETE' }),
};
