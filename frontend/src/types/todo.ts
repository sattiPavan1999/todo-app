/** Implements PRI-001, PRI-005, BR-PRI-02. */

/** The only priority values a todo can have. */
export const TODO_PRIORITIES = ["Low", "Medium", "High"] as const;

export type TodoPriority = (typeof TODO_PRIORITIES)[number];

export interface Todo {
    id: string;
    title: string;
    description: string | null;
    isCompleted: boolean;
    createdAt: string;
    priority: TodoPriority;
  }
