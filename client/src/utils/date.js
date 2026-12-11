const pad = (n) => String(n).padStart(2, '0');

export function toDateString(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const todayString = () => toDateString(new Date());

export function isOverdue(task) {
  return Boolean(task.due_date) && task.status !== 'completed' && task.due_date < todayString();
}

export function formatDue(due) {
  if (!due) return '';
  const today = new Date();
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  if (due === toDateString(today)) return 'Today';
  if (due === toDateString(tomorrow)) return 'Tomorrow';
  const d = new Date(`${due}T00:00:00`);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    ...(d.getFullYear() !== today.getFullYear() ? { year: 'numeric' } : {}),
  });
}
