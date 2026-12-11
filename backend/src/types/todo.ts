export type TodoStatus = 'PENDING' | 'COMPLETED';

/** A todo exactly as stored in / returned from PostgreSQL. */
export interface Todo {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateTodoInput {
  title: string;
  description?: string | null;
  status?: TodoStatus;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string | null;
  status?: TodoStatus;
}
