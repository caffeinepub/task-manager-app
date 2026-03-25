import type React from "react";
import { createContext, useCallback, useContext, useReducer } from "react";
import type { Task } from "../features/tasks/domain/types";
import type { TaskFormValues } from "../features/tasks/domain/types";

interface TaskState {
  tasks: Task[];
  loading: boolean;
  saving: boolean;
  error: string | null;
  draft: Partial<TaskFormValues> | null;
}

type TaskAction =
  | { type: "LOAD_TASKS"; payload: Task[] }
  | { type: "CREATE_TASK"; payload: Task }
  | { type: "UPDATE_TASK"; payload: Task }
  | { type: "DELETE_TASK"; payload: bigint }
  | { type: "SET_DRAFT"; payload: Partial<TaskFormValues> }
  | { type: "CLEAR_DRAFT" }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_SAVING"; payload: boolean };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case "LOAD_TASKS":
      return { ...state, tasks: action.payload, loading: false };
    case "CREATE_TASK":
      return { ...state, tasks: [...state.tasks, action.payload] };
    case "UPDATE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id ? action.payload : t,
        ),
      };
    case "DELETE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.payload),
      };
    case "SET_DRAFT":
      return { ...state, draft: action.payload };
    case "CLEAR_DRAFT":
      return { ...state, draft: null };
    case "SET_ERROR":
      return { ...state, error: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "SET_SAVING":
      return { ...state, saving: action.payload };
    default:
      return state;
  }
}

interface TaskContextValue {
  state: TaskState;
  dispatch: React.Dispatch<TaskAction>;
  loadTasks: (tasks: Task[]) => void;
  createTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: bigint) => void;
  setDraft: (draft: Partial<TaskFormValues>) => void;
  clearDraft: () => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
  setSaving: (saving: boolean) => void;
}

const TaskContext = createContext<TaskContextValue | null>(null);

const initialState: TaskState = {
  tasks: [],
  loading: true,
  saving: false,
  error: null,
  draft: null,
};

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  const loadTasks = useCallback(
    (tasks: Task[]) => dispatch({ type: "LOAD_TASKS", payload: tasks }),
    [],
  );
  const createTask = useCallback(
    (task: Task) => dispatch({ type: "CREATE_TASK", payload: task }),
    [],
  );
  const updateTask = useCallback(
    (task: Task) => dispatch({ type: "UPDATE_TASK", payload: task }),
    [],
  );
  const deleteTask = useCallback(
    (id: bigint) => dispatch({ type: "DELETE_TASK", payload: id }),
    [],
  );
  const setDraft = useCallback(
    (draft: Partial<TaskFormValues>) =>
      dispatch({ type: "SET_DRAFT", payload: draft }),
    [],
  );
  const clearDraft = useCallback(() => dispatch({ type: "CLEAR_DRAFT" }), []);
  const setError = useCallback(
    (error: string | null) => dispatch({ type: "SET_ERROR", payload: error }),
    [],
  );
  const setLoading = useCallback(
    (loading: boolean) => dispatch({ type: "SET_LOADING", payload: loading }),
    [],
  );
  const setSaving = useCallback(
    (saving: boolean) => dispatch({ type: "SET_SAVING", payload: saving }),
    [],
  );

  return (
    <TaskContext.Provider
      value={{
        state,
        dispatch,
        loadTasks,
        createTask,
        updateTask,
        deleteTask,
        setDraft,
        clearDraft,
        setError,
        setLoading,
        setSaving,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTaskContext must be used within TaskProvider");
  return ctx;
}
