import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { LogOut, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import { navItems } from "./navItems";

const linkClass = ({ isActive }) =>
  `flex items-center gap-4 rounded-xl px-4 py-3.5 text-base font-semibold transition-colors ${
    isActive
      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
      : "text-neutral-700 hover:bg-black/5 dark:text-neutral-300 dark:hover:bg-white/5"
  }`;

// Slide-in menu for phones. The top bar in MainLayout opens it.
export default function MobileNav({ open, onClose }) {
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const handleLogout = async () => {
    onClose();
    try {
      await logout();
    } catch {
      toast.error("Could not sign out cleanly. You were signed out locally.");
    }
  };

  return (
    <div className={`fixed inset-0 z-50 md:hidden ${open ? "" : "pointer-events-none"}`}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
        aria-hidden={!open}
        inert={!open}
        className={`absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-white shadow-xl transition-transform duration-300 ease-out dark:bg-neutral-950 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-2 pt-[calc(env(safe-area-inset-top)+1rem)]">
          <span className="font-belanosima text-2xl font-bold text-indigo-600 dark:text-indigo-300">
            Yappa Admin
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-full p-2 text-neutral-500 hover:bg-black/5 dark:text-neutral-400 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3">
          {navItems.map(({ icon: Icon, label, path }) => (
            <NavLink key={path} to={path} onClick={onClose} className={linkClass}>
              <Icon className="h-5 w-5 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-black/10 px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-4 dark:border-neutral-800">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{user?.email}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-base font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-500/10"
          >
            <LogOut className="h-5 w-5" />
            Sign out
          </button>
        </div>
      </aside>
    </div>
  );
}
