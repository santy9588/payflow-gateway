import { cn } from "@/lib/utils";
import {
  ArrowLeftRight,
  BarChart2,
  Key,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import type { Page } from "../App";

const sidebarItems = [
  { id: "dashboard" as Page, label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions" as Page, label: "Transactions", icon: ArrowLeftRight },
  { id: "analytics" as Page, label: "Analytics", icon: BarChart2 },
  { id: "customers" as Page, label: "Customers", icon: Users },
  { id: "api-keys" as Page, label: "API Keys", icon: Key },
  { id: "settings" as Page, label: "Settings", icon: Settings },
];

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  isOpen: boolean;
}

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
}: SidebarProps) {
  return (
    <aside
      className={cn(
        "flex-shrink-0 flex flex-col bg-card border-r border-border transition-all duration-200",
        isOpen ? "w-60" : "w-16",
      )}
    >
      <div className="h-16 flex items-center px-4 border-b border-border gap-2">
        <div
          className="h-8 w-8 rounded-lg bg-navy flex items-center justify-center flex-shrink-0"
          role="img"
          aria-label="PayFlow logo"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            aria-hidden="true"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" />
            <path
              d="M2 17l10 5 10-5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M2 12l10 5 10-5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {isOpen && (
          <span className="font-heading font-bold text-lg text-foreground truncate">
            PayFlow
          </span>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 flex flex-col gap-1">
        {sidebarItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              type="button"
              key={`${item.id}-${item.label}`}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all w-full text-left",
                isActive
                  ? "bg-navy text-white"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              title={!isOpen ? item.label : undefined}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {isOpen && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {isOpen && (
        <div className="px-4 py-3 border-t border-border">
          <p className="text-xs text-muted-foreground">PayFlow Gateway v2.0</p>
        </div>
      )}
    </aside>
  );
}
