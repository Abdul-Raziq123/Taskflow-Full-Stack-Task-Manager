import { Inbox, SearchX } from 'lucide-react';

export default function EmptyState({ filtered, onNew }) {
  const Icon = filtered ? SearchX : Inbox;
  return (
    <div className="surface flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-indigo-500/10 text-indigo-500">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-medium">{filtered ? 'No tasks match your filters' : 'No tasks yet'}</p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {filtered ? 'Try adjusting or resetting the filters.' : <>Press <span className="kbd">N</span> or use the button to add your first task.</>}
        </p>
      </div>
      {!filtered && <button onClick={onNew} className="btn-primary">Create a task</button>}
    </div>
  );
}
