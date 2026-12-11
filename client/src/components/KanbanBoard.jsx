import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import TaskCard from './TaskCard';
import { STATUSES } from '../utils/constants';

const spring = { type: 'spring', stiffness: 500, damping: 38 };

// Native HTML5 drag & drop between columns (works with mouse; on touch use the check button or the edit dialog).
export default function KanbanBoard({ tasks, loading, onToggle, onEdit, onDelete, onMove, onAdd }) {
  const [overColumn, setOverColumn] = useState(null);
  const [draggingId, setDraggingId] = useState(null);

  const columns = useMemo(
    () => STATUSES.map((s) => ({ ...s, items: tasks.filter((t) => t.status === s.id) })),
    [tasks]
  );

  const handleDrop = (e, status) => {
    e.preventDefault();
    setOverColumn(null);
    const id = Number(e.dataTransfer.getData('text/plain'));
    if (id) onMove(id, status);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3" aria-busy={loading}>
      {columns.map((col) => (
        <section
          key={col.id}
          aria-label={col.label}
          onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (overColumn !== col.id) setOverColumn(col.id); }}
          onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOverColumn(null); }}
          onDrop={(e) => handleDrop(e, col.id)}
          className={`flex min-h-[220px] flex-col rounded-xl border p-2.5 transition-colors ${
            overColumn === col.id
              ? 'border-indigo-500/60 bg-indigo-500/5'
              : 'border-slate-200 bg-slate-100/60 dark:border-white/10 dark:bg-white/[0.02]'
          }`}
        >
          <header className="mb-2.5 flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${col.dot}`} />
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">{col.label}</h2>
              <span className="rounded-full bg-slate-200 px-1.5 text-[11px] font-medium tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">{col.items.length}</span>
            </div>
            <button onClick={() => onAdd(col.id)} className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200" aria-label={`Add task to ${col.label}`}>
              <Plus className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-2">
            <AnimatePresence mode="popLayout" initial={false}>
              {col.items.map((task) => (
                <motion.div
                  key={task.id}
                  layout="position"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: draggingId === task.id ? 0.4 : 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
                  transition={spring}
                  draggable={!task._pending}
                  onDragStartCapture={(e) => {
                    e.dataTransfer.setData('text/plain', String(task.id));
                    e.dataTransfer.effectAllowed = 'move';
                    setDraggingId(task.id);
                  }}
                  onDragEndCapture={() => { setDraggingId(null); setOverColumn(null); }}
                  className={task._pending ? '' : 'cursor-grab active:cursor-grabbing'}
                >
                  <TaskCard task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
                </motion.div>
              ))}
            </AnimatePresence>
            {col.items.length === 0 && !loading && (
              <p className="rounded-lg border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400 dark:border-white/10">
                Drop tasks here
              </p>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
