import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";
import { TODO_PRIORITIES } from "./types/todo";
import type { Todo, TodoPriority } from "./types/todo";
import {
  getTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} from "./services/todoService";

const DEFAULT_PRIORITY: TodoPriority = "Medium";

/**
 * Implements PRI-004, PRI-005, PRI-006, PRI-007, BR-PRI-01, NFR-PRI-02, AC-PRI-001, AC-PRI-011,
 * AC-PRI-012, AC-PRI-015, AC-PRI-016, AC-PRI-017.
 */
function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TodoPriority>(DEFAULT_PRIORITY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTodos = async () => {
    try {
      const data = await getTodos();
      setTodos(data);
    } catch {
      setError("Unable to load todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTodos();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      if (editingId) {
        await updateTodo(
          editingId,
          title,
          description,
          todos.find((todo) => todo.id === editingId)?.isCompleted ?? false,
          priority
        );

        setTodos((previous) =>
          previous.map((todo) =>
            todo.id === editingId
              ? { ...todo, title, description, priority }
              : todo
          )
        );

        setEditingId(null);
      } else {
        const newTodo = await createTodo(title, description, priority);
        setTodos((previous) => [newTodo, ...previous]);
      }

      setTitle("");
      setDescription("");
      setPriority(DEFAULT_PRIORITY);
      setError("");
    } catch {
      setError("Unable to save todo");
    }
  };

  const handleEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setTitle(todo.title);
    setDescription(todo.description ?? "");
    setPriority(todo.priority);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id);
      setTodos((previous) => previous.filter((todo) => todo.id !== id));
      if (id === editingId) {
        setEditingId(null);
        setTitle("");
        setDescription("");
        setPriority(DEFAULT_PRIORITY);
      }
    } catch {
      setError("Unable to delete todo");
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    const updatedStatus = !todo.isCompleted;

    try {
      await updateTodo(
        todo.id,
        todo.title,
        todo.description ?? "",
        updatedStatus,
        todo.priority
      );

      setTodos((previous) =>
        previous.map((item) =>
          item.id === todo.id ? { ...item, isCompleted: updatedStatus } : item
        )
      );
    } catch {
      setError("Unable to update todo status");
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>My Todo App</h1>
        <p>Organize your tasks and stay productive.</p>
      </header>

      <form className="todo-form" onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Todo" : "Create a Todo"}</h2>

        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="What needs to be done?"
          required
        />

        <textarea
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Add a description..."
        />

        <label className="priority-field">
          Priority
          <select
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as TodoPriority)
            }
          >
            {TODO_PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>

        <div className="todo-actions">
          <button className="primary-button" type="submit">
            {editingId ? "Update Todo" : "Add Todo"}
          </button>

          {editingId && (
            <button
              className="secondary-button"
              type="button"
              onClick={() => {
                setEditingId(null);
                setTitle("");
                setDescription("");
                setPriority(DEFAULT_PRIORITY);
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {error && <p className="error-message">{error}</p>}

      <h2>My Tasks ({todos.length})</h2>

      {loading ? (
        <p>Loading todos...</p>
      ) : todos.length === 0 ? (
        <p>No tasks yet. Create your first Todo!</p>
      ) : (
        <div className="todo-list">
          {todos.map((todo) => (
            <div
              className={`todo-card ${todo.isCompleted ? "completed" : ""}`}
              key={todo.id}
            >
              <h3>{todo.title}</h3>
              <p>{todo.description || "No description"}</p>

              <span
                className={`status ${
                  todo.isCompleted ? "completed" : "pending"
                }`}
              >
                {todo.isCompleted ? "Completed" : "Pending"}
              </span>
              <span className="priority">Priority: {todo.priority}</span>

              <div className="todo-actions">
                <button
                  className="secondary-button"
                  onClick={() => handleToggleComplete(todo)}
                >
                  {todo.isCompleted ? "Mark Pending" : "Complete"}
                </button>

                <button
                  className="secondary-button"
                  onClick={() => handleEdit(todo)}
                >
                  Edit
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDelete(todo.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;
