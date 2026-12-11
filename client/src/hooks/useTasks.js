import { useCallback, useEffect, useRef, useState } from 'react';
import { api, getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import { useDebounce } from './useDebounce';

export const DEFAULT_FILTERS = {
  q: '', status: '', priority: '', category: '', overdue: false, sort: 'created_at', order: 'desc',
};

export function useTasks() {
  const toast = useToast();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);

  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;
  const requestId = useRef(0);

  const debouncedQ = useDebounce(filters.q, 300);
  const { status, priority, category, overdue, sort, order } = filters;

  // Server-side search + filtering. The request counter drops out-of-order responses.
  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);
    const params = { sort, order };
    if (debouncedQ.trim()) params.q = debouncedQ.trim();
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (category) params.category = category;
    if (overdue) params.overdue = 'true';

    api.get('/tasks', { params })
      .then(({ data }) => { if (id === requestId.current) setTasks(data.tasks); })
      .catch((err) => { if (id === requestId.current) toast(getErrorMessage(err), 'error'); })
      .finally(() => { if (id === requestId.current) setLoading(false); });
  }, [debouncedQ, status, priority, category, overdue, sort, order, toast]);

  const refreshMeta = useCallback(async () => {
    try {
      const [s, c] = await Promise.all([api.get('/tasks/stats'), api.get('/tasks/categories')]);
      setStats(s.data.stats);
      setCategories(c.data.categories);
    } catch { /* analytics are non-critical; the next mutation retries */ }
  }, []);

  useEffect(() => { refreshMeta(); }, [refreshMeta]);

  const setFilter = useCallback((key, value) => setFilters((f) => ({ ...f, [key]: value })), []);
  const resetFilters = useCallback(() => setFilters(DEFAULT_FILTERS), []);

  // ---- Optimistic mutations: UI updates instantly, rolls back + toasts on failure ----

  const createTask = useCallback(async (values) => {
    const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const now = new Date().toISOString();
    setTasks((prev) => [{ id: tempId, ...values, created_at: now, updated_at: now, _pending: true }, ...prev]);
    try {
      const { data } = await api.post('/tasks', values);
      setTasks((prev) => prev.map((t) => (t.id === tempId ? data.task : t)));
      refreshMeta();
    } catch (err) {
      setTasks((prev) => prev.filter((t) => t.id !== tempId));
      toast(`Couldn't create task. ${getErrorMessage(err)}`, 'error');
    }
  }, [refreshMeta, toast]);

  const updateTask = useCallback(async (id, patch) => {
    const original = tasksRef.current.find((t) => t.id === id);
    if (!original || original._pending) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
    try {
      const { data } = await api.patch(`/tasks/${id}`, patch);
      setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
      refreshMeta();
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? original : t)));
      toast(`Couldn't update task. ${getErrorMessage(err)}`, 'error');
    }
  }, [refreshMeta, toast]);

  const deleteTask = useCallback(async (id) => {
    const index = tasksRef.current.findIndex((t) => t.id === id);
    const original = tasksRef.current[index];
    if (!original || original._pending) return;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    try {
      await api.delete(`/tasks/${id}`);
      refreshMeta();
    } catch (err) {
      setTasks((prev) => {
        if (prev.some((t) => t.id === id)) return prev;
        const next = [...prev];
        next.splice(Math.min(index, next.length), 0, original);
        return next;
      });
      toast(`Couldn't delete task. ${getErrorMessage(err)}`, 'error');
    }
  }, [refreshMeta, toast]);

  return {
    tasks, loading, stats, categories, filters,
    setFilter, resetFilters, createTask, updateTask, deleteTask,
  };
}
