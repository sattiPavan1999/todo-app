import { query } from '../config/database';
import { CreateTodoInput, Todo, TodoStatus, UpdateTodoInput } from '../types/todo';

// The ONLY layer that contains SQL. Always use parameters ($1, $2...) - never string concatenation.
const COLUMNS = 'id, title, description, status, created_at, updated_at';

export async function findAll(status?: TodoStatus): Promise<Todo[]> {
  if (status) {
    const result = await query<Todo>(
      `SELECT ${COLUMNS} FROM todos WHERE status = $1 ORDER BY created_at DESC`,
      [status],
    );
    return result.rows;
  }
  const result = await query<Todo>(`SELECT ${COLUMNS} FROM todos ORDER BY created_at DESC`);
  return result.rows;
}

export async function findById(id: string): Promise<Todo | null> {
  const result = await query<Todo>(`SELECT ${COLUMNS} FROM todos WHERE id = $1`, [id]);
  return result.rows[0] ?? null;
}

export async function create(input: CreateTodoInput): Promise<Todo> {
  const result = await query<Todo>(
    `INSERT INTO todos (title, description, status)
     VALUES ($1, $2, COALESCE($3, 'PENDING'))
     RETURNING ${COLUMNS}`,
    [input.title, input.description ?? null, input.status ?? null],
  );
  return result.rows[0];
}

/** Updates only the fields that are provided. Returns null if the todo does not exist. */
export async function update(id: string, input: UpdateTodoInput): Promise<Todo | null> {
  const sets: string[] = [];
  const params: unknown[] = [];

  if (input.title !== undefined) {
    params.push(input.title);
    sets.push(`title = $${params.length}`);
  }
  if (input.description !== undefined) {
    params.push(input.description);
    sets.push(`description = $${params.length}`);
  }
  if (input.status !== undefined) {
    params.push(input.status);
    sets.push(`status = $${params.length}`);
  }

  if (sets.length === 0) {
    return findById(id);
  }

  sets.push('updated_at = NOW()');
  params.push(id);

  const result = await query<Todo>(
    `UPDATE todos SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING ${COLUMNS}`,
    params,
  );
  return result.rows[0] ?? null;
}

/** Returns true if a row was deleted. */
export async function remove(id: string): Promise<boolean> {
  const result = await query('DELETE FROM todos WHERE id = $1', [id]);
  return (result.rowCount ?? 0) > 0;
}
