import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import {
  clearDraftStorage,
  loadDraft,
  useDraftPersistence,
} from "../../../hooks/useDraftPersistence";
import type { Task, TaskFormErrors, TaskFormValues } from "../domain/types";
import { TaskStatus } from "../domain/types";

interface TaskFormProps {
  open: boolean;
  task: Task | null;
  tasks: Task[];
  saving: boolean;
  onSave: (values: TaskFormValues) => void;
  onClose: () => void;
}

const defaultValues: TaskFormValues = {
  title: "",
  description: "",
  dueDate: "",
  status: TaskStatus.toDo,
  blockedBy: "",
};

function validate(values: TaskFormValues): TaskFormErrors {
  const errors: TaskFormErrors = {};
  if (!values.title.trim()) errors.title = "Title is required";
  else if (values.title.length > 100)
    errors.title = "Title must be 100 characters or fewer";
  if (values.description && values.description.length > 500)
    errors.description = "Description must be 500 characters or fewer";
  if (!values.dueDate) errors.dueDate = "Due date is required";
  else if (Number.isNaN(new Date(values.dueDate).getTime()))
    errors.dueDate = "Invalid date";
  return errors;
}

export function TaskForm({
  open,
  task,
  tasks,
  saving,
  onSave,
  onClose,
}: TaskFormProps) {
  const isEdit = task !== null;

  const [values, setValues] = useState<TaskFormValues>(defaultValues);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof TaskFormValues, boolean>>
  >({});

  const taskId = task?.id;

  // Initialize form when opened
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentionally runs only when open/isEdit/taskId changes
  useEffect(() => {
    if (!open) return;
    if (isEdit && task) {
      const dueDateStr = new Date(Number(task.dueDate))
        .toISOString()
        .split("T")[0];
      setValues({
        title: task.title,
        description: task.description,
        dueDate: dueDateStr,
        status: task.status,
        blockedBy:
          task.blockedBy !== undefined ? task.blockedBy.toString() : "",
      });
      clearDraftStorage();
    } else {
      const draft = loadDraft();
      if (draft) {
        setValues({ ...defaultValues, ...draft });
      } else {
        setValues(defaultValues);
      }
    }
    setErrors({});
    setTouched({});
  }, [open, isEdit, taskId]);

  useDraftPersistence(values, open && !isEdit);

  const handleChange = useCallback(
    (field: keyof TaskFormValues, value: string) => {
      setValues((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleBlur = useCallback(
    (field: keyof TaskFormValues) => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      setErrors((prev) => ({
        ...prev,
        ...validate({ ...values, [field]: values[field] }),
      }));
    },
    [values],
  );

  const handleSubmit = () => {
    const allTouched: Partial<Record<keyof TaskFormValues, boolean>> = {
      title: true,
      dueDate: true,
      description: true,
    };
    setTouched(allTouched);
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    onSave(values);
  };

  const otherTasks = tasks.filter((t) => t.id !== task?.id);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/30 z-40"
            onClick={onClose}
          />
          {/* Panel */}
          <motion.div
            key="panel"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 60 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-card border-l border-border shadow-2xl z-50 flex flex-col"
            data-ocid="tasks.modal"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-foreground">
                {isEdit ? "Edit Task" : "New Task"}
              </h2>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={onClose}
                data-ocid="tasks.close_button"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {/* Title */}
              <div className="space-y-1.5">
                <Label htmlFor="task-title">
                  Title <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="task-title"
                  value={values.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  onBlur={() => handleBlur("title")}
                  placeholder="Enter task title"
                  maxLength={100}
                  data-ocid="tasks.input"
                />
                {touched.title && errors.title && (
                  <p
                    className="text-xs text-destructive"
                    data-ocid="tasks.error_state"
                  >
                    {errors.title}
                  </p>
                )}
                <p className="text-xs text-muted-foreground text-right">
                  {values.title.length}/100
                </p>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="task-desc">Description</Label>
                <Textarea
                  id="task-desc"
                  value={values.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  onBlur={() => handleBlur("description")}
                  placeholder="Optional description..."
                  maxLength={500}
                  rows={3}
                  data-ocid="tasks.textarea"
                />
                {touched.description && errors.description && (
                  <p className="text-xs text-destructive">
                    {errors.description}
                  </p>
                )}
                <p className="text-xs text-muted-foreground text-right">
                  {values.description.length}/500
                </p>
              </div>

              {/* Due Date */}
              <div className="space-y-1.5">
                <Label htmlFor="task-due">
                  Due Date <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="task-due"
                  type="date"
                  value={values.dueDate}
                  onChange={(e) => handleChange("dueDate", e.target.value)}
                  onBlur={() => handleBlur("dueDate")}
                  data-ocid="tasks.input"
                />
                {touched.dueDate && errors.dueDate && (
                  <p className="text-xs text-destructive">{errors.dueDate}</p>
                )}
              </div>

              {/* Status */}
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={values.status}
                  onValueChange={(v) => handleChange("status", v)}
                >
                  <SelectTrigger data-ocid="tasks.select">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TaskStatus.toDo}>To Do</SelectItem>
                    <SelectItem value={TaskStatus.inProgress}>
                      In Progress
                    </SelectItem>
                    <SelectItem value={TaskStatus.done}>Done</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Blocked By */}
              <div className="space-y-1.5">
                <Label>Blocked By</Label>
                <Select
                  value={values.blockedBy || "none"}
                  onValueChange={(v) =>
                    handleChange("blockedBy", v === "none" ? "" : v)
                  }
                >
                  <SelectTrigger data-ocid="tasks.select">
                    <SelectValue placeholder="None" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {otherTasks.map((t) => (
                      <SelectItem key={t.id.toString()} value={t.id.toString()}>
                        #{t.id.toString()} — {t.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex gap-3 justify-end">
              <Button
                variant="outline"
                onClick={onClose}
                data-ocid="tasks.cancel_button"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={saving}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="tasks.submit_button"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : isEdit ? (
                  "Update Task"
                ) : (
                  "Create Task"
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
