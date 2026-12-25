
/** Implements PRI-005, BR-PRI-01. */
export type Priority = "Low" | "Medium" | "High";

/** A todo as returned by the API. */
export interface Todo {
    id: string;
    title: string;
    description: string | null;
    isCompleted: boolean;
    priority: Priority;
    createdAt: string;
  }
  