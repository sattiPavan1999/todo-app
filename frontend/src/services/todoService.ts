
/** Implements PRI-001, PRI-004, BR-PRI-02, AC-PRI-001, AC-PRI-013. */
import type { Priority, Todo } from "../types/todo";

const API_URL = `${window.RUNTIME_CONFIG.API_URL}/todos`;

export const getTodos = async (): Promise<Todo[]> => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch todos");
  }

  return response.json();
};

/** Creates a todo with the chosen priority; throws if the API rejects it. */
export const createTodo = async (
    title: string,
    description: string,
    priority: Priority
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
  

  /** Updates a todo; priority is sent only when given, otherwise the stored level is kept. Throws on failure. */
  export const updateTodo = async (
    id: string,
    title: string,
    description: string,
    isCompleted: boolean,
    priority?: Priority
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
  