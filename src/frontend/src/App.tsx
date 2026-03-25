import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Check, ClipboardList, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { TaskProvider } from "./context/TaskContext";
import { TaskList } from "./features/tasks/presentation/TaskList";
import { useInternetIdentity } from "./hooks/useInternetIdentity";

export default function App() {
  const { identity, login, isInitializing, isLoggingIn } =
    useInternetIdentity();

  if (isInitializing) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center"
        data-ocid="app.loading_state"
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center">
            <ClipboardList className="w-7 h-7 text-primary" />
          </div>
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="min-h-screen bg-background relative flex items-center justify-center p-4 overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 bg-grid-pattern" />

        {/* Floating orbs */}
        <div className="absolute top-1/4 -left-24 w-96 h-96 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -right-24 w-96 h-96 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
        <div className="absolute top-3/4 left-1/3 w-64 h-64 rounded-full bg-primary/8 blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          <div className="bg-card/80 backdrop-blur-md border border-border rounded-3xl shadow-glow p-10 flex flex-col items-center gap-8">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-glow"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.58 0.22 272), oklch(0.50 0.22 290))",
              }}
            >
              <ClipboardList className="w-10 h-10 text-white" />
            </motion.div>

            {/* Headline */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="text-center"
            >
              <h1 className="font-display text-4xl font-bold text-foreground leading-tight mb-3">
                Organize your work,{" "}
                <span className="font-italic-accent text-primary">
                  effortlessly
                </span>
              </h1>
              <p className="text-muted-foreground text-base leading-relaxed">
                Your personal task manager, powered by the Internet Computer
              </p>
            </motion.div>

            {/* Feature bullets */}
            <motion.ul
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="w-full flex flex-col gap-3"
            >
              {[
                "Private & encrypted",
                "Accessible anywhere",
                "Sync across devices",
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-primary" />
                  </div>
                  <span className="text-sm text-foreground/80">{feature}</span>
                </li>
              ))}
            </motion.ul>

            {/* Sign in button */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="w-full"
            >
              <Button
                className="w-full h-12 text-base font-semibold bg-primary text-white hover:bg-primary/90 rounded-xl shadow-glow transition-all duration-200 hover:shadow-none"
                onClick={() => login()}
                disabled={isLoggingIn}
                data-ocid="login.primary_button"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign in with Internet Identity"
                )}
              </Button>
            </motion.div>

            <p className="text-xs text-muted-foreground text-center">
              Your data is private and stored on the Internet Computer
            </p>
          </div>
        </motion.div>

        <Toaster richColors position="top-right" />
      </div>
    );
  }

  return (
    <TaskProvider>
      <TaskList />
      <Toaster richColors position="top-right" />
    </TaskProvider>
  );
}
