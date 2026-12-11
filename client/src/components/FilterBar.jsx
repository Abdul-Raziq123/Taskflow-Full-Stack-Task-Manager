import { AlertTriangle, Columns3, LayoutList, Search, X } from 'lucide-react';
import { PRIORITIES, SORT_OPTIONS, STATUSES } from '../utils/constants';

export default function FilterBar({ filters, setFilter, resetFilters, categories, view, setView, searchRef }) {
  const hasFilters =
    filters.q || filters.status || filters.priority || filters.category || filters.overdue ||
    filters.sort !== 'created_at';

  const onSort = (e) => {
    const [sort, order] = e.target.value.split(':');
    setFilter('sort', sort);
    setFilter('order', order);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            value={filters.q}
            onChange={(e) => setFilter('q', e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            maxLength={100}
            className="input pl-9 pr-9"
          />
          {filters.q ? (
            <button onClick={() => setFilter('q', '')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="Clear search">
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="kbd absolute right-2.5 top-1/2 hidden -translate-y-1/2 sm:inline">/</span>
          )}
        </div>

        <div className="flex rounded-lg border border-slate-300 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-white/5" role="group" aria-label="View">
          {[{ id: 'list', icon: LayoutList, label: 'List' }, { id: 'board', icon: Columns3, label: 'Board' }].map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              aria-pressed={view === v.id}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                view === v.id
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-white/10 dark:text-white'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <v.icon className="h-3.5 w-3.5" />
              {v.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Filter by status" value={filters.status} onChange={(e) => setFilter('status', e.target.value)} className="input w-auto py-1.5 text-xs">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <select aria-label="Filter by priority" value={filters.priority} onChange={(e) => setFilter('priority', e.target.value)} className="input w-auto py-1.5 text-xs">
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select aria-label="Filter by category" value={filters.category} onChange={(e) => setFilter('category', e.target.value)} className="input w-auto max-w-[10rem] py-1.5 text-xs">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          onClick={() => setFilter('overdue', !filters.overdue)}
          aria-pressed={filters.overdue}
          className={`btn border py-1.5 text-xs ${
            filters.overdue
              ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300'
              : 'border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10'
          }`}
        >
          <AlertTriangle className="h-3.5 w-3.5" /> Overdue
        </button>
        <select aria-label="Sort tasks" value={`${filters.sort}:${filters.order}`} onChange={onSort} className="input ml-auto w-auto py-1.5 text-xs">
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {hasFilters && (
          <button onClick={resetFilters} className="btn-ghost py-1.5 text-xs">
            <X className="h-3.5 w-3.5" /> Reset
          </button>
        )}
      </div>
    </div>
  );
}
