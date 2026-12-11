// Small segmented radio-style control used in the task modal.
export default function Segmented({ label, value, options, onChange }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-lg border border-slate-300 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-white/5">
      {options.map((o) => {
        const active = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(o.id)}
            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${
              active
                ? 'bg-white text-slate-900 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
