import { AnimatePresence, motion } from 'framer-motion';
import TaskCard from './TaskCard';
import EmptyState from './EmptyState';

const spring = { type: 'spring', stiffness: 500, damping: 38 };

export default function ListView({ tasks, loading, filtered, onToggle, onEdit, onDelete, onNew }) {
  if (loading && tasks.length === 0) {
    return (
      <div className="space-y-2" aria-busy="true">
        {[0, 1, 2, 3].map((i) => <div key={i} className="surface h-[74px] animate-pulse" />)}
      </div>
    );
  }
  if (tasks.length === 0) return <EmptyState filtered={filtered} onNew={onNew} />;

  return (
    <ul className="space-y-2">
      <AnimatePresence mode="popLayout" initial={false}>
        {tasks.map((task) => (
          <motion.li
            key={task.id}
            layout="position"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
            transition={spring}
          >
            <TaskCard task={task} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
