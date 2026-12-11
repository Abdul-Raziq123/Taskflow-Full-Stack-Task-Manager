import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { useTasks } from './hooks/useTasks';
import AuthPage from './components/AuthPage';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import FilterBar from './components/FilterBar';
import ListView from './components/ListView';
import KanbanBoard from './components/KanbanBoard';
import TaskModal from './components/TaskModal';

function Shell() {
  const {
    tasks, loading, stats, categories, filters,
    setFilter, resetFilters, createTask, updateTask, deleteTask,
  } = useTasks();

  const [view, setView] = useState(() => {
    try { return localStorage.getItem('tm-view') === 'board' ? 'board' : 'list'; } catch { return 'list'; }
  });
  const [modal, setModal] = useState(null); // null | { task?: Task, defaults?: {...} }
  const searchRef = useRef(null);

  useEffect(() => {
    try { localStorage.setItem('tm-view', view); } catch { /* ignore */ }
  }, [view]);

  const closeModal = useCallback(() => setModal(null), []);
  const openNew = useCallback((status) => setModal({ defaults: status ? { status } : {} }), []);

  // Keyboard-first shortcuts: N = new task, / = search, V = toggle view (Esc is handled by the modal)
  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || modal) return;
      const el = e.target;
      const typing = el instanceof HTMLElement && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName));
      if (typing) return;
      const key = e.key.toLowerCase();
      if (key === 'n') { e.preventDefault(); openNew(); }
      else if (key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      else if (key === 'v') setView((v) => (v === 'list' ? 'board' : 'list'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, openNew]);

  const handleSubmit = (values) => {
    if (modal?.task) updateTask(modal.task.id, values);
    else createTask(values);
    setModal(null);
  };

  const handleToggle = (task) =>
    updateTask(task.id, { status: task.status === 'completed' ? 'todo' : 'completed' });

  const handleMove = (id, status) => {
    const task = tasks.find((t) => t.id === id);
    if (task && task.status !== status) updateTask(id, { status });
  };

  const filtered = Boolean(filters.q || filters.status || filters.priority || filters.category || filters.overdue);
  const common = {
    tasks, loading,
    onToggle: handleToggle,
    onEdit: (task) => setModal({ task }),
    onDelete: (task) => deleteTask(task.id),
  };

  return (
    <div className="min-h-screen">
      <Header onNew={() => openNew()} />
      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <StatsBar stats={stats} />
        <FilterBar
          filters={filters} setFilter={setFilter} resetFilters={resetFilters}
          categories={categories} view={view} setView={setView} searchRef={searchRef}
        />
        {view === 'list'
          ? <ListView {...common} filtered={filtered} onNew={() => openNew()} />
          : <KanbanBoard {...common} onMove={handleMove} onAdd={openNew} />}
      </main>

      <AnimatePresence>
        {modal && (
          <TaskModal
            key={modal.task?.id ?? 'new'}
            task={modal.task}
            defaults={modal.defaults}
            categories={categories}
            onSubmit={handleSubmit}
            onClose={closeModal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function Gate() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-500" aria-label="Loading" />
      </div>
    );
  }
  return user ? <Shell /> : <AuthPage />;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Gate />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
