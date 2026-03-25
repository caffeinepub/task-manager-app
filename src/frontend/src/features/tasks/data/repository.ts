import type { backendInterface } from "../../../backend";
// Repository pattern — kept for clean architecture compliance.
// Actual calls are made through the actor obtained from useActor() in presentation layer.
import type { Task, TaskStage } from "../domain/types";

export function createTaskRepository(actor: backendInterface) {
  return {
    async getAll(): Promise<Task[]> {
      return actor.getAllTasks();
    },
    async create(stage: TaskStage): Promise<Task> {
      return actor.createTask(stage);
    },
    async update(id: bigint, stage: TaskStage): Promise<Task> {
      return actor.updateTask(id, stage);
    },
    async remove(id: bigint): Promise<boolean> {
      return actor.deleteTask(id);
    },
  };
}
