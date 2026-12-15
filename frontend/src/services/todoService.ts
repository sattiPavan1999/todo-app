
import type { Todo } from "../types/todo";

const API_URL = `${window.RUNTIME_CONFIG.API_URL}/todos`;

export const getTodos = async (): Promise<Todo[]> => {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error("Failed to fetch todos");
  }

  return response.json();
};


export const createTodo = async (
    title: string,
    description: string
  ): Promise<Todo> => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
      }),
    });
  
    if (!response.ok) {
      throw new Error("Failed to create todo");
    }
  
    return response.json();
  };
  

  export const updateTodo = async (
    id: string,
    title: string,
    description: string,
    isCompleted: boolean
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
  