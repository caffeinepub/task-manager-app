import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ClipboardList,
  Loader2,
  LogOut,
  Plus,
  Rocket,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useTaskContext } from "../../../context/TaskContext";
import { useActor } from "../../../hooks/useActor";
import { useDebounce } from "../../../hooks/useDebounce";
import { clearDraftStorage } from "../../../hooks/useDraftPersistence";
import { useInternetIdentity } from "../../../hooks/useInternetIdentity";
import type {
  SortBy,
  StatusFilter,
  Task,
  TaskFormValues,
} from "../domain/types";
import { TaskStatus } from "../domain/types";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { TaskCard } from "./TaskCard";
import { TaskForm } from "./TaskForm";

function truncatePrincipal(principal: string): string {
  if (principal.length <= 12) return principal;
  return `${principal.slice(0, 5)}...${principal.slice(-3)}`;
}

function DemoTaskCard({ onDismiss }: { onDismiss: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.96 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      data-ocid="demo.card"
      className="relative col-span-full rounded-xl border border-primary/40 bg-card p-5 overflow-hidden"
      style={{
        boxShadow:
          "0 0 0 1px oklch(0.58 0.22 272 / 0.2), 0 8px 24px oklch(0.58 0.22 272 / 0.1)",
      }}
    >
      {/* Gradient top accent bar */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5"
        style={{
          background:
            "linear-gradient(90deg, oklch(0.58 0.22 272), oklch(0.78 0.15 65))",
        }}
      />

      {/* Background glow */}
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-primary/5 blur-3xl pointer-events-none -translate-x-16 -translate-y-16" />

      <div className="relative flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Icon */}
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.58 0.22 272 / 0.3), oklch(0.78 0.15 65 / 0.2))",
          }}
        >
          <Rocket className="w-6 h-6 text-primary" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display text-lg font-bold text-foreground">
              Welcome to TaskFlow! 🎉
            </h3>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
              style={{
                background: "oklch(0.78 0.15 65 / 0.2)",
                color: "oklch(0.78 0.15 65)",
              }}
            >
              <Sparkles className="w-3 h-3" />
              Demo
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            This is a demo — create your first real task using the{" "}
            <strong className="text-foreground font-medium">
              Add New Task
            </strong>{" "}
            button above.
          </p>
        </div>

        {/* Dismiss */}
        <Button
          size="sm"
          variant="ghost"
          className="shrink-0 text-muted-foreground hover:text-foreground h-8 px-3 text-xs gap-1.5"
          onClick={onDismiss}
          data-ocid="demo.close_button"
        >
          <X className="w-3.5 h-3.5" />
          Got it, dismiss
        </Button>
      </div>
    </motion.div>
  );
}

export function TaskList() {
  const { state, loadTasks, createTask, updateTask, deleteTask, setSaving } =
    useTaskContext();
  const { actor, isFetching: actorFetching } = useActor();
  const { identity, clear } = useInternetIdentity();

  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("dueDate");
  const [showDemo, setShowDemo] = useState(
    !localStorage.getItem("taskflow_demo_dismissed"),
  );

  const debouncedSearch = useDebounce(searchInput, 300);

  const principalText = useMemo(() => {
    if (!identity) return null;
    return truncatePrincipal(identity.getPrincipal().toString());
  }, [identity]);

  // Load tasks
  useEffect(() => {
    if (!actor || actorFetching) return;
    let cancelled = false;
    actor
      .getAllTasks()
      .then((tasks) => {
        if (!cancelled) loadTasks(tasks);
      })
      .catch((err: Error) => {
        if (!cancelled)
          toast.error(`Failed to load tasks: ${err.message ?? err}`);
      });
    return () => {
      cancelled = true;
    };
  }, [actor, actorFetching, loadTasks]);

  // Auto-hide demo when tasks exist
  useEffect(() => {
    if (!state.loading && state.tasks.length > 0 && showDemo) {
      setShowDemo(false);
    }
  }, [state.loading, state.tasks.length, showDemo]);

  const handleDismissDemo = useCallback(() => {
    localStorage.setItem("taskflow_demo_dismissed", "1");
    setShowDemo(false);
  }, []);

  const filteredAndSorted = useMemo(() => {
    let result = [...state.tasks];

    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }

    if (statusFilter !== "all") {
      result = result.filter((t) => t.status === statusFilter);
    }

    result.sort((a, b) => {
      if (sortBy === "dueDate") return Number(a.dueDate - b.dueDate);
      if (sortBy === "createdAt") return Number(a.createdAt - b.createdAt);
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

    return result;
  }, [state.tasks, debouncedSearch, statusFilter, sortBy]);

  const openCreate = useCallback(() => {
    setEditingTask(null);
    setFormOpen(true);
  }, []);

  const openEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setFormOpen(true);
  }, []);

  const openDelete = useCallback((task: Task) => {
    setDeleteTarget(task);
  }, []);

  const handleSave = useCallback(
    async (values: TaskFormValues) => {
      if (!actor) return;
      setSaving(true);
      await new Promise((r) => setTimeout(r, 2000));
      try {
        const dueDateMs = BigInt(new Date(values.dueDate).getTime());
        const blockedBy = values.blockedBy
          ? BigInt(values.blockedBy)
          : undefined;
        const stage = {
          title: values.title,
          description: values.description,
          dueDate: dueDateMs,
          status: values.status,
          blockedBy,
        };

        if (editingTask) {
          const updated = await actor.updateTask(editingTask.id, stage);
          updateTask(updated);
          toast.success("Task updated successfully");
        } else {
          const created = await actor.createTask(stage);
          createTask(created);
          toast.success("Task created successfully");
        }

        clearDraftStorage();
        setFormOpen(false);
        setEditingTask(null);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        toast.error(`Failed to save: ${message}`);
      } finally {
        setSaving(false);
      }
    },
    [actor, editingTask, updateTask, createTask, setSaving],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!actor || !deleteTarget) return;
    try {
      await actor.deleteTask(deleteTarget.id);
      deleteTask(deleteTarget.id);
      toast.success("Task deleted");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Failed to delete: ${message}`);
    } finally {
      setDeleteTarget(null);
    }
  }, [actor, deleteTarget, deleteTask]);

  // Stats
  const totalCount = state.tasks.length;
  const inProgressCount = state.tasks.filter(
    (t) => t.status === TaskStatus.inProgress,
  ).length;
  const doneCount = state.tasks.filter(
    (t) => t.status === TaskStatus.done,
  ).length;

  return (
    <div className="min-h-screen bg-background">
      {/* Top app bar */}
      <header className="bg-card/80 backdrop-blur-md border-b border-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          {/* Left: Logo + nav */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.50 0.22 290))",
                }}
              >
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg font-bold text-foreground tracking-tight">
                TaskFlow
              </span>
            </div>
            <nav className="hidden md:flex items-center gap-1">
              <button
                type="button"
                className="relative px-3 py-2 text-sm font-medium text-foreground"
                data-ocid="nav.link"
              >
                My Tasks
                <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />
              </button>
              {["Projects", "Team", "Analytics", "Settings"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="nav.link"
                >
                  {item}
                </button>
              ))}
            </nav>
          </div>

          {/* Right */}
          <div className="flex items-center gap-3">
            <Button
              size="sm"
              className="hidden sm:flex items-center gap-1.5 font-semibold rounded-lg"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.52 0.22 288))",
                color: "white",
              }}
              onClick={openCreate}
              data-ocid="tasks.open_modal_button"
            >
              <Plus className="w-4 h-4" />
              Add New Task
            </Button>
            {principalText && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground font-mono hidden sm:block">
                  {principalText}
                </span>
                <button
                  type="button"
                  onClick={() => clear()}
                  className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                  title="Sign out"
                  data-ocid="auth.button"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Page title */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-5"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <h1 className="font-display text-3xl font-bold text-foreground">
              My Tasks
            </h1>
            <Button
              size="sm"
              className="sm:hidden flex items-center gap-1.5"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.52 0.22 288))",
                color: "white",
              }}
              onClick={openCreate}
              data-ocid="tasks.open_modal_button"
            >
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>

          {/* Stats bar */}
          {!state.loading && (
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-1.5 text-sm font-medium">
                <span className="w-2 h-2 rounded-full bg-muted-foreground" />
                <span className="text-foreground">{totalCount}</span>
                <span className="text-muted-foreground">Total</span>
              </div>
              <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-1.5 text-sm font-medium">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: "oklch(0.58 0.22 272)" }}
                />
                <span className="text-foreground">{inProgressCount}</span>
                <span className="text-muted-foreground">In Progress</span>
              </div>
              <div className="flex items-center gap-2 bg-card border border-border rounded-full px-4 py-1.5 text-sm font-medium">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: "oklch(0.54 0.16 145)" }}
                />
                <span className="text-foreground">{doneCount}</span>
                <span className="text-muted-foreground">Done</span>
              </div>
            </div>
          )}
        </motion.div>

        {/* Filter row */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6"
        >
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search tasks..."
              className="pl-9 bg-card border-border"
              data-ocid="tasks.search_input"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v as StatusFilter)}
          >
            <SelectTrigger
              className="bg-card border-border"
              data-ocid="tasks.select"
            >
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value={TaskStatus.toDo}>To Do</SelectItem>
              <SelectItem value={TaskStatus.inProgress}>In Progress</SelectItem>
              <SelectItem value={TaskStatus.done}>Done</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
            <SelectTrigger
              className="bg-card border-border"
              data-ocid="tasks.select"
            >
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dueDate">Sort by Due Date</SelectItem>
              <SelectItem value="createdAt">Sort by Created Date</SelectItem>
              <SelectItem value="title">Sort by Title</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {/* Task grid / states */}
        {state.loading ? (
          <div
            className="flex items-center justify-center py-24"
            data-ocid="tasks.loading_state"
          >
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {showDemo && filteredAndSorted.length === 0 && (
              <motion.div
                key="demo-and-empty"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                <DemoTaskCard onDismiss={handleDismissDemo} />
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="col-span-full flex flex-col items-center justify-center py-16 gap-4"
                  data-ocid="tasks.empty_state"
                >
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <ClipboardList className="w-8 h-8 text-primary/50" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      No tasks yet
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Create your first task to get started
                    </p>
                    <Button
                      onClick={openCreate}
                      className="font-semibold"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.52 0.22 288))",
                        color: "white",
                      }}
                      data-ocid="tasks.primary_button"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New Task
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {!showDemo && filteredAndSorted.length === 0 && (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-24 gap-4"
                data-ocid="tasks.empty_state"
              >
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <ClipboardList className="w-10 h-10 text-primary/50" />
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {debouncedSearch || statusFilter !== "all"
                      ? "No matching tasks"
                      : "No tasks yet"}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {debouncedSearch || statusFilter !== "all"
                      ? "Try adjusting your search or filter"
                      : "Create your first task to get started"}
                  </p>
                  {!debouncedSearch && statusFilter === "all" && (
                    <Button
                      onClick={openCreate}
                      className="font-semibold"
                      style={{
                        background:
                          "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.52 0.22 288))",
                        color: "white",
                      }}
                      data-ocid="tasks.primary_button"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add New Task
                    </Button>
                  )}
                </div>
              </motion.div>
            )}

            {filteredAndSorted.length > 0 && (
              <motion.div
                key="grid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
                data-ocid="tasks.list"
              >
                <AnimatePresence mode="popLayout">
                  {filteredAndSorted.map((task, i) => (
                    <TaskCard
                      key={task.id.toString()}
                      task={task}
                      tasks={state.tasks}
                      searchQuery={debouncedSearch}
                      index={i}
                      onEdit={openEdit}
                      onDelete={openDelete}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto py-6 border-t border-border text-center">
        <p className="text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()}. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>

      {/* Task Form Panel */}
      <TaskForm
        open={formOpen}
        task={editingTask}
        tasks={state.tasks}
        saving={state.saving}
        onSave={handleSave}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
      />

      {/* Delete Confirm */}
      <DeleteConfirmDialog
        task={deleteTarget}
        open={deleteTarget !== null}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
