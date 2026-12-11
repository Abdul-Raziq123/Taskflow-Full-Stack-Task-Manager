import { motion } from 'framer-motion';
import { AlertTriangle, CalendarClock, CircleDashed, Target } from 'lucide-react';

function Card({ icon: Icon, label, value, tone = 'text-slate-500 dark:text-slate-400', children }) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        <Icon className={`h-4 w-4 ${tone}`} />
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      {children}
    </div>
  );
}

export default function StatsBar({ stats }) {
  const s = stats || { total: 0, completed: 0, in_progress: 0, overdue: 0, due_today: 0, completion_rate: 0 };
  return (
    <section aria-label="Task analytics" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Card icon={Target} label="Completion rate" value={`${s.completion_rate}%`} tone="text-emerald-500">
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-400"
            initial={false}
            animate={{ width: `${s.completion_rate}%` }}
            transition={{ type: 'spring', stiffness: 120, damping: 20 }}
          />
        </div>
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{s.completed} of {s.total} done</p>
      </Card>
      <Card icon={AlertTriangle} label="Overdue" value={s.overdue} tone={s.overdue > 0 ? 'text-rose-500' : undefined}>
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{s.overdue > 0 ? 'Needs attention' : 'All caught up'}</p>
      </Card>
      <Card icon={CalendarClock} label="Due today" value={s.due_today} tone="text-amber-500">
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">Not yet completed</p>
      </Card>
      <Card icon={CircleDashed} label="In progress" value={s.in_progress} tone="text-indigo-500">
        <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">{s.total} tasks total</p>
      </Card>
    </section>
  );
}
