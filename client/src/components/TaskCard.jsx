import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Check, Loader2, Pencil, Tag, Trash2 } from 'lucide-react';
import { PRIORITY_META } from '../utils/constants';
import { formatDue, isOverdue } from '../utils/date';

// Presentational card used by both the List and Kanban views.
export default function TaskCard({ task, onToggle, onEdit, onDelete }) {
  const done = task.status === 'completed';
  const overdue = isOverdue(task);
  const pending = Boolean(task._pending);
  const priority = PRIORITY_META[task.priority];

  return (
    <div className={`group surface p-3 transition-colors hover:border-slate-300 dark:hover:border-white/20 ${pending ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggle(task)}
          disabled={pending}
          aria-label={done ? 'Mark as to do' : 'Mark as completed'}
          aria-pressed={done}
          className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 ${
            done
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-300 hover:border-indigo-500 dark:border-white/25'
          }`}
        >
          <AnimatePresence initial={false}>
            {done && (
              <motion.span
                key="check"
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 22 }}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <div className="min-w-0 flex-1">
          <p className={`break-words text-sm font-medium ${done ? 'text-slate-400 line-through dark:text-slate-500' : ''}`}>
            {task.title}
          </p>
          {task.description && (
            <p className="mt-0.5 line-clamp-2 break-words text-xs text-slate-500 dark:text-slate-400">{task.description}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className={`chip ${priority.chip}`}>{priority.label}</span>
            <span className="chip border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400">
              <Tag className="h-3 w-3" />{task.category}
            </span>
            {task.due_date && (
              <span className={`chip ${overdue
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                : 'border-slate-200 text-slate-500 dark:border-white/10 dark:text-slate-400'}`}>
                <Calendar className="h-3 w-3" />{formatDue(task.due_date)}{overdue && ' · overdue'}
              </span>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-0.5 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
          ) : (
            <>
              <button onClick={() => onEdit(task)} className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200" aria-label={`Edit ${task.title}`}>
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button onClick={() => onDelete(task)} className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500" aria-label={`Delete ${task.title}`}>
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
