
/** Implements PRI-001, PRI-004. */
import type { Todo, TodoPriority } from "../types/todo";

const API_URL = `${window.RUNTIME_CONFIG.API_URL}/todos`;

export const getTodos = async (): Promise<Todo[]> => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch todos");
  }

  return response.json();
};

/** Creates a todo with the chosen priority and returns it; throws when the API rejects it. */
export const createTodo = async (
    title: string,
    description: string,
    priority: TodoPriority
  ): Promise<Todo> => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        priority,
      }),
    });
  
    if (!response.ok) {
      throw new Error("Failed to create todo");
    }
  
    return response.json();
  };
  

  /** Replaces a todo's details, including its priority; throws when the API rejects it. */
  export const updateTodo = async (
    id: string,
    title: string,
    description: string,
    isCompleted: boolean,
    priority: TodoPriority
  ): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        isCompleted,
        priority,
      }),
    });
  
    if (!response.ok) {
      throw new Error("Failed to update todo");
    }
  };

  
export const deleteTodo = async (id: string): Promise<void> => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });
  
    if (!response.ok) {
      throw new Error("Failed to delete todo");
    }
  };
  