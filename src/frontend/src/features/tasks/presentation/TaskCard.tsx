import { Button } from "@/components/ui/button";
import { AlertTriangle, CalendarDays, Pencil, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { HighlightText } from "../../../components/HighlightText";
import type { Task } from "../domain/types";
import { TaskStatus } from "../domain/types";

interface TaskCardProps {
  task: Task;
  tasks: Task[];
  searchQuery: string;
  index: number;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const STATUS_CONFIG: Record<
  TaskStatus,
  {
    label: string;
    dot: string;
    badge: string;
    badgeText: string;
    border: string;
  }
> = {
  [TaskStatus.toDo]: {
    label: "To Do",
    dot: "oklch(0.55 0.02 258)",
    badge: "oklch(0.55 0.02 258 / 0.2)",
    badgeText: "oklch(0.75 0.02 258)",
    border: "oklch(0.55 0.02 258)",
  },
  [TaskStatus.inProgress]: {
    label: "In Progress",
    dot: "oklch(0.58 0.22 272)",
    badge: "oklch(0.58 0.22 272 / 0.2)",
    badgeText: "oklch(0.78 0.15 272)",
    border: "oklch(0.58 0.22 272)",
  },
  [TaskStatus.done]: {
    label: "Done",
    dot: "oklch(0.54 0.16 145)",
    badge: "oklch(0.54 0.16 145 / 0.2)",
    badgeText: "oklch(0.74 0.16 145)",
    border: "oklch(0.54 0.16 145)",
  },
};

function StatusBadge({ status }: { status: TaskStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium"
      style={{ background: cfg.badge, color: cfg.badgeText }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ background: cfg.dot }}
      />
      {cfg.label}
    </span>
  );
}

function formatDueDate(dueDate: bigint): string {
  const date = new Date(Number(dueDate));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function TaskCard({
  task,
  tasks,
  searchQuery,
  index,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const blockerTask = useMemo(() => {
    if (task.blockedBy === undefined) return null;
    return tasks.find((t) => t.id === task.blockedBy) ?? null;
  }, [task.blockedBy, tasks]);

  const isBlocked =
    blockerTask !== null && blockerTask.status !== TaskStatus.done;

  const cfg = STATUS_CONFIG[task.status];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      data-ocid={`tasks.item.${index + 1}`}
      className={`group relative bg-card rounded-xl border border-border p-5 shadow-card transition-all duration-200 hover:shadow-card-hover flex flex-col gap-3 overflow-hidden ${
        isBlocked ? "opacity-60 grayscale" : ""
      }`}
    >
      {/* Left status border */}
      <div
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
        style={{ background: cfg.border }}
      />

      {/* Hover gradient overlay */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none rounded-xl"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.58 0.22 272 / 0.04) 0%, transparent 60%)",
        }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between gap-2 pl-2">
        <h3 className="font-display text-[15px] font-semibold text-card-foreground leading-snug flex-1 min-w-0">
          <HighlightText text={task.title} highlight={searchQuery} />
        </h3>
        <span
          className="flex items-center gap-1 text-xs text-muted-foreground whitespace-nowrap shrink-0 rounded-full px-2 py-0.5"
          style={{ background: "oklch(0.26 0.02 258)" }}
        >
          <CalendarDays className="w-3 h-3" />
          {formatDueDate(task.dueDate)}
        </span>
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-2 pl-2">
        <StatusBadge status={task.status} />
      </div>

      {/* Description preview */}
      {task.description && (
        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed pl-2">
          {task.description}
        </p>
      )}

      {/* Blocked indicator */}
      {isBlocked && blockerTask && (
        <div
          className="flex items-center gap-1.5 text-xs font-medium pl-2"
          style={{ color: "oklch(0.65 0.15 35)" }}
        >
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>
            Blocked by #{blockerTask.id.toString()}: {blockerTask.title}
          </span>
        </div>
      )}

      {/* Actions — shown on hover */}
      <div className="flex items-center gap-1 pt-1 border-t border-border mt-auto opacity-0 group-hover:opacity-100 transition-opacity duration-150 pl-2">
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-muted-foreground hover:text-foreground hover:bg-primary/10"
          onClick={() => onEdit(task)}
          data-ocid={`tasks.edit_button.${index + 1}`}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 px-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => onDelete(task)}
          data-ocid={`tasks.delete_button.${index + 1}`}
        >
          <Trash2 className="w-3.5 h-3.5" />
        </Button>
      </div>
    </motion.div>
  );
}
