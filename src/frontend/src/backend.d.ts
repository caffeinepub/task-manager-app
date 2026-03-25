import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface TaskStage {
    status: TaskStatus;
    title: string;
    dueDate: bigint;
    blockedBy?: bigint;
    description: string;
}
export interface Task {
    id: bigint;
    status: TaskStatus;
    title: string;
    createdAt: bigint;
    dueDate: bigint;
    blockedBy?: bigint;
    description: string;
}
export enum TaskStatus {
    done = "done",
    toDo = "toDo",
    inProgress = "inProgress"
}
export interface backendInterface {
    createTask(taskStage: TaskStage): Promise<Task>;
    deleteTask(id: bigint): Promise<boolean>;
    getAllTasks(): Promise<Array<Task>>;
    getTask(id: bigint): Promise<Task>;
    updateTask(id: bigint, taskStage: TaskStage): Promise<Task>;
}
