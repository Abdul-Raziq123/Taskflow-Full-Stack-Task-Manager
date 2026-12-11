import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCheck, Loader2, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getErrorMessage } from '../api/client';

export default function AuthPage() {
  const { login, register } = useAuth();
  const { theme, toggle } = useTheme();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isLogin = mode === 'login';
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
      <button onClick={toggle} className="btn-ghost absolute right-4 top-4 px-2" aria-label="Toggle theme">
        {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="glass relative w-full max-w-sm p-6"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-3 grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30">
            <CheckCheck className="h-5 w-5" />
          </span>
          <h1 className="text-lg font-semibold tracking-tight">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isLogin ? 'Log in to manage your tasks.' : 'Start organising your work in seconds.'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3" noValidate>
          {!isLogin && (
            <div>
              <label htmlFor="name" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Name</label>
              <input id="name" value={form.name} onChange={set('name')} autoComplete="name" required maxLength={100} className="input" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Email</label>
            <input id="email" type="email" value={form.email} onChange={set('email')} autoComplete="email" required className="input" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">Password</label>
            <input
              id="password" type="password" value={form.password} onChange={set('password')}
              autoComplete={isLogin ? 'current-password' : 'new-password'} required maxLength={72} className="input"
            />
            {!isLogin && <p className="mt-1 text-[11px] text-slate-400">At least 8 characters, with a letter and a number.</p>}
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">{error}</p>
          )}

          <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLogin ? 'Log in' : 'Create account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500 dark:text-slate-400">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button onClick={() => { setMode(isLogin ? 'register' : 'login'); setError(''); }} className="font-medium text-indigo-500 hover:text-indigo-400">
            {isLogin ? 'Sign up' : 'Log in'}
          </button>
        </p>
      </motion.div>
    </main>
  );
}
