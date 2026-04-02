import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell, Menu, Settings } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  const { identity, clear } = useInternetIdentity();
  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.substring(0, 8)}...`
    : "Guest";

  return (
    <header className="h-16 bg-navy text-white flex items-center px-6 gap-4 flex-shrink-0">
      <button
        type="button"
        data-ocid="header.toggle"
        onClick={onMenuToggle}
        className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex items-center gap-2">
        <div
          className="h-7 w-7 rounded-lg bg-teal flex items-center justify-center"
          role="img"
          aria-label="PayFlow logo"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            aria-hidden="true"
          >
            <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white" />
            <path
              d="M2 17l10 5 10-5"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M2 12l10 5 10-5"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <span className="font-heading font-bold text-lg">PayFlow</span>
      </div>

      <nav className="flex items-center gap-1 ml-4">
        {["Dashboard", "Transactions", "Analytics", "Customers"].map((item) => (
          <span
            key={item}
            className="px-3 py-1.5 text-sm text-white/70 hover:text-white rounded-md hover:bg-white/10 cursor-pointer transition-colors"
          >
            {item}
          </span>
        ))}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <button
          type="button"
          className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
          aria-label="Settings"
        >
          <Settings className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 pl-3 border-l border-white/20">
          <Avatar className="h-7 w-7">
            <AvatarFallback className="bg-teal text-white text-xs">
              {shortPrincipal.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <span className="text-sm font-medium text-white/90">
            {shortPrincipal}
          </span>
          <Button
            data-ocid="header.logout_button"
            variant="ghost"
            size="sm"
            onClick={clear}
            className="text-white/70 hover:text-white hover:bg-white/10 text-xs h-7 px-2"
          >
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
}
