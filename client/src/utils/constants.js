export const STATUSES = [
  { id: 'todo', label: 'To Do', dot: 'bg-slate-400' },
  { id: 'in_progress', label: 'In Progress', dot: 'bg-amber-400' },
  { id: 'completed', label: 'Done', dot: 'bg-emerald-400' },
];

export const PRIORITIES = [
  { id: 'low', label: 'Low', chip: 'border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-300' },
  { id: 'medium', label: 'Medium', chip: 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-300' },
  { id: 'high', label: 'High', chip: 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300' },
];

export const PRIORITY_META = Object.fromEntries(PRIORITIES.map((p) => [p.id, p]));
export const STATUS_META = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

export const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Newest first' },
  { value: 'due_date:asc', label: 'Due date' },
  { value: 'priority:desc', label: 'Priority' },
  { value: 'title:asc', label: 'Title A–Z' },
];
