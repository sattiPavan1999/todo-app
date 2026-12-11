import { useState } from 'react';
import { Todo, TodoInput } from '../types/todo';
import TodoForm from './TodoForm';

interface Props {
  todo: Todo;
  onToggle: (todo: Todo) => Promise<void>;
  onUpdate: (id: string, input: TodoInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function TodoItem({ todo, onToggle, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const completed = todo.status === 'COMPLETED';

  if (editing) {
    return (
      <li className="todo editing">
        <TodoForm
          initial={{ title: todo.title, description: todo.description }}
          submitLabel="Save changes"
          onSubmit={async (input) => {
            await onUpdate(todo.id, input);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={`todo${completed ? ' completed' : ''}`}>
      <input
        type="checkbox"
        checked={completed}
        onChange={() => onToggle(todo)}
        aria-label={completed ? 'Mark as pending' : 'Mark as completed'}
      />
      <div className="content">
        <span className="title">{todo.title}</span>
        {todo.description && <p className="description">{todo.description}</p>}
        <span className="meta">Created {new Date(todo.created_at).toLocaleString()}</span>
      </div>
      <div className="actions">
        <button className="secondary" onClick={() => setEditing(true)}>
          Edit
        </button>
        <button className="danger" onClick={() => onDelete(todo.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
