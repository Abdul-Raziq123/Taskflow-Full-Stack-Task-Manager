import { CheckCheck, LogOut, Moon, Plus, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Header({ onNew }) {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-slate-50/80 backdrop-blur-xl dark:border-white/10 dark:bg-ink-950/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
            <CheckCheck className="h-4 w-4" />
          </span>
          <span className="text-sm font-semibold tracking-tight">Taskflow</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button onClick={onNew} className="btn-primary">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New task</span>
            <span className="kbd hidden border-white/30 bg-white/15 text-white sm:inline">N</span>
          </button>
          <button onClick={toggle} className="btn-ghost px-2" aria-label="Toggle theme" title="Toggle theme">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <div className="mx-1 hidden h-5 w-px bg-slate-200 dark:bg-white/10 sm:block" />
          <span className="hidden max-w-[10rem] truncate text-xs text-slate-500 dark:text-slate-400 sm:block" title={user?.email}>
            {user?.name}
          </span>
          <button onClick={logout} className="btn-ghost px-2" aria-label="Log out" title="Log out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
