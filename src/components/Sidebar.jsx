import { LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";
import { navItems } from "./navItems";

const linkClass = ({ isActive }) =>
  `group flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors lg:justify-start ${
    isActive
      ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300"
      : "text-neutral-600 hover:bg-black/5 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-neutral-100"
  }`;

// Tablet and desktop navigation. Phones use MobileNav instead.
export default function Sidebar() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      toast.error("Could not sign out cleanly. You were signed out locally.");
    }
  };

  return (
    <aside className="sticky top-0 hidden h-screen w-[76px] shrink-0 select-none flex-col overflow-hidden border-r border-black/10 bg-white px-2 py-6 dark:border-neutral-800 dark:bg-neutral-950 md:flex lg:w-[240px] lg:px-4">
      <div className="pointer-events-none absolute left-1/2 top-0 h-36 w-36 -translate-x-1/2 rounded-full bg-indigo-500/10 blur-[70px] dark:bg-indigo-600/20" />

      <div className="relative z-10 mb-8 text-center lg:px-3 lg:text-left">
        <span className="font-belanosima text-2xl font-bold tracking-wide text-indigo-600 dark:text-indigo-300">
          <span className="hidden lg:inline">Yappa Admin</span>
          <span className="lg:hidden">Y</span>
        </span>
        <p className="mt-1 hidden text-xs font-medium uppercase tracking-widest text-neutral-400 lg:block">
          Dashboard
        </p>
      </div>

      <nav className="relative z-10 flex flex-1 flex-col gap-1.5 overflow-y-auto">
        {navItems.map(({ icon: Icon, label, path }) => (
          <NavLink key={path} to={path} title={label} className={linkClass}>
            <Icon className="h-5 w-5 shrink-0" />
            <span className="hidden lg:inline">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="relative z-10 mt-4 border-t border-black/10 pt-4 dark:border-neutral-800">
        <div className="mb-2 hidden min-w-0 px-3 lg:block">
          <p className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {user?.name}
          </p>
          <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Sign out"
          className="flex w-full items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-neutral-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-neutral-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-300 lg:justify-start"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          <span className="hidden lg:inline">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
