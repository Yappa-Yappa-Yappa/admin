import { useCallback, useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./Sidebar";
import MobileNav from "./MobileNav";

export default function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <div className="flex min-h-screen w-full bg-neutral-50 dark:bg-neutral-900">
      <Sidebar />
      <MobileNav open={menuOpen} onClose={closeMenu} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-black/10 bg-white/90 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/90 md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="rounded-xl p-2 text-neutral-700 hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
          >
            <Menu className="h-6 w-6" />
          </button>
          <span className="font-belanosima text-xl font-bold text-indigo-600 dark:text-indigo-300">
            Yappa Admin
          </span>
        </header>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
