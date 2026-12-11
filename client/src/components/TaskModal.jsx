import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import Segmented from './Segmented';
import { PRIORITIES, STATUSES } from '../utils/constants';

const EMPTY = { title: '', description: '', status: 'todo', priority: 'medium', category: 'General', due_date: '' };

export default function TaskModal({ task, defaults, categories, onSubmit, onClose }) {
  const isEdit = Boolean(task);
  const [form, setForm] = useState(() =>
    task
      ? {
          title: task.title,
          description: task.description ?? '',
          status: task.status,
          priority: task.priority,
          category: task.category,
          due_date: task.due_date ?? '',
        }
      : { ...EMPTY, ...defaults }
  );
  const [error, setError] = useState('');
  const titleRef = useRef(null);

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setValue = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = (e) => {
    e?.preventDefault();
    const title = form.title.trim();
    if (!title) { setError('Title is required'); titleRef.current?.focus(); return; }
    onSubmit({
      title,
      description: form.description.trim() || null,
      status: form.status,
      priority: form.priority,
      category: form.category.trim() || 'General',
      due_date: form.due_date || null,
    });
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.form
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? 'Edit task' : 'New task'}
        onSubmit={submit}
        onKeyDown={(e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit(e); }}
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
        className="glass w-full max-w-lg p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold">{isEdit ? 'Edit task' : 'New task'}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <input
              ref={titleRef}
              value={form.title}
              onChange={(e) => { set('title')(e); if (error) setError(''); }}
              placeholder="Task title"
              maxLength={255}
              aria-label="Title"
              aria-invalid={Boolean(error)}
              className="input py-2.5 text-base font-medium"
            />
            {error && <p className="mt-1 text-xs text-rose-500" role="alert">{error}</p>}
          </div>

          <textarea
            value={form.description}
            onChange={set('description')}
            placeholder="Add a description…"
            rows={3}
            maxLength={5000}
            aria-label="Description"
            className="input resize-none"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Status</label>
              <Segmented label="Status" value={form.status} options={STATUSES} onChange={setValue('status')} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Priority</label>
              <Segmented label="Priority" value={form.priority} options={PRIORITIES} onChange={setValue('priority')} />
            </div>
            <div>
              <label htmlFor="tm-category" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Category</label>
              <input id="tm-category" list="tm-categories" value={form.category} onChange={set('category')} maxLength={50} className="input" />
              <datalist id="tm-categories">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div>
              <label htmlFor="tm-due" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Due date</label>
              <input id="tm-due" type="date" value={form.due_date} onChange={set('due_date')} className="input dark:[color-scheme:dark]" />
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="hidden text-[11px] text-slate-400 sm:block">
            <span className="kbd">Esc</span> to close · <span className="kbd">Ctrl</span>+<span className="kbd">Enter</span> to save
          </p>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">{isEdit ? 'Save changes' : 'Create task'}</button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}
