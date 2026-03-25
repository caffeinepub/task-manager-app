import { useEffect } from "react";
import type { TaskFormValues } from "../features/tasks/domain/types";

const DRAFT_KEY = "taskflow_draft";

export function saveDraft(draft: Partial<TaskFormValues>): void {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore
  }
}

export function loadDraft(): Partial<TaskFormValues> | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<TaskFormValues>) : null;
  } catch {
    return null;
  }
}

export function clearDraftStorage(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function useDraftPersistence(
  values: Partial<TaskFormValues>,
  enabled: boolean,
): void {
  useEffect(() => {
    if (enabled) {
      saveDraft(values);
    }
  }, [values, enabled]);
}
