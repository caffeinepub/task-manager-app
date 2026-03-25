import { TaskStatus } from "../../../backend";
export type { Task, TaskStage } from "../../../backend";
export { TaskStatus };

export type SortBy = "dueDate" | "createdAt" | "title";
export type StatusFilter = "all" | TaskStatus;

export interface TaskFormValues {
  title: string;
  description: string;
  dueDate: string; // ISO date string YYYY-MM-DD
  status: TaskStatus;
  blockedBy: string; // task id as string, or ""
}

export interface TaskFormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
  status?: string;
  blockedBy?: string;
}
