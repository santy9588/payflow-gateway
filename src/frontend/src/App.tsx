import { Toaster } from "@/components/ui/sonner";
import { Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import ApiKeys from "./pages/ApiKeys";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";

export type Page =
  | "dashboard"
  | "transactions"
  | "analytics"
  | "customers"
  | "api-keys"
  | "settings";

export default function App() {
  const { identity, login, isInitializing } = useInternetIdentity();
  const [activePage, setActivePage] = useState<Page>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  if (isInitializing) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="text-sm text-muted-foreground">
            Initializing PayFlow...
          </p>
        </div>
      </div>
    );
  }

  if (!identity) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col items-center gap-8 text-center max-w-md px-4"
        >
          <div className="flex items-center gap-2">
            <div
              className="h-10 w-10 rounded-xl bg-navy flex items-center justify-center"
              role="img"
              aria-label="PayFlow logo"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <polyline
                  points="9 22 9 12 15 12 15 22"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <span className="text-2xl font-heading font-bold text-foreground">
              PayFlow
            </span>
          </div>
          <div>
            <h1 className="text-3xl font-heading font-bold text-foreground mb-2">
              Payment Gateway Dashboard
            </h1>
            <p className="text-muted-foreground">
              Sign in to manage your Google Pay transactions, analytics, and
              payment processing.
            </p>
          </div>
          <button
            type="button"
            data-ocid="login.primary_button"
            onClick={login}
            className="w-full max-w-xs bg-navy text-white py-3 px-8 rounded-xl font-semibold text-base hover:opacity-90 transition-opacity"
          >
            Sign In to PayFlow
          </button>
          <p className="text-xs text-muted-foreground">
            Secured by Internet Identity
          </p>
        </motion.div>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":
        return <Dashboard />;
      case "transactions":
        return <Transactions />;
      case "api-keys":
        return <ApiKeys />;
      default:
        return (
          <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
            <p className="text-lg font-semibold capitalize">{activePage}</p>
            <p className="text-sm">Coming soon</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
      />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="px-6 py-3 border-t border-border bg-card text-xs text-muted-foreground">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
      <Toaster richColors />
    </div>
  );
}
