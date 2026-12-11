import { useCallback, useEffect, useMemo, useState } from 'react';
import TodoForm from '../components/TodoForm';
import TodoItem from '../components/TodoItem';
import { todoApi } from '../services/api';
import { Todo, TodoInput } from '../types/todo';

type Filter = 'ALL' | 'PENDING' | 'COMPLETED';

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>('ALL');

  const load = useCallback(async () => {
    try {
      setTodos(await todoApi.list());
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Runs an API call, then replaces the list state. Errors are shown in the banner.
  async function run(action: () => Promise<void>) {
    try {
      await action();
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      throw err;
    }
  }

  const handleCreate = (input: TodoInput) =>
    run(async () => {
      const created = await todoApi.create(input);
      setTodos((prev) => [created, ...prev]);
    });

  const handleUpdate = (id: string, input: TodoInput) =>
    run(async () => {
      const updated = await todoApi.update(id, input);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const handleToggle = (todo: Todo) =>
    run(async () => {
      const next = todo.status === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
      const updated = await todoApi.setStatus(todo.id, next);
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? updated : t)));
    }).catch(() => undefined);

  const handleDelete = (id: string) =>
    run(async () => {
      await todoApi.remove(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }).catch(() => undefined);

  const visible = useMemo(
    () => (filter === 'ALL' ? todos : todos.filter((t) => t.status === filter)),
    [todos, filter],
  );
  const pendingCount = todos.filter((t) => t.status === 'PENDING').length;

  return (
    <main className="container">
      <h1>Todos</h1>
      <p className="subtitle">
        {todos.length === 0 ? 'Nothing here yet.' : `${pendingCount} pending, ${todos.length - pendingCount} completed`}
      </p>

      {error && (
        <div className="error" role="alert">
          {error}
          <button className="secondary" onClick={load}>
            Retry
          </button>
        </div>
      )}

      <section className="card">
        <TodoForm submitLabel="Add todo" onSubmit={handleCreate} />
      </section>

      <div className="filters" role="tablist" aria-label="Filter todos">
        {(['ALL', 'PENDING', 'COMPLETED'] as Filter[]).map((f) => (
          <button key={f} className={filter === f ? 'active' : 'secondary'} onClick={() => setFilter(f)}>
            {f === 'ALL' ? 'All' : f === 'PENDING' ? 'Pending' : 'Completed'}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="empty">{todos.length === 0 ? 'Add your first todo above.' : 'No todos match this filter.'}</p>
      ) : (
        <ul className="todo-list">
          {visible.map((todo) => (
            <TodoItem key={todo.id} todo={todo} onToggle={handleToggle} onUpdate={handleUpdate} onDelete={handleDelete} />
          ))}
        </ul>
      )}
    </main>
  );
}
