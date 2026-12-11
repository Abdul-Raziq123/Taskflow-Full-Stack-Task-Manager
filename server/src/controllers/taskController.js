import { pool } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const COLUMNS =
  'id, title, description, status, priority, category, due_date, created_at, updated_at';

// Whitelisted ORDER BY expressions (user input is never interpolated into SQL)
const SORTS = {
  created_at: 'created_at',
  updated_at: 'updated_at',
  title: 'title',
  priority: "FIELD(priority, 'low', 'medium', 'high')",
  due_date: 'due_date',
};

const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

// Every query below is scoped with user_id = req.user.id => strict tenant isolation.
async function findOwnedTask(id, userId) {
  const [rows] = await pool.execute(
    `SELECT ${COLUMNS} FROM tasks WHERE id = ? AND user_id = ? LIMIT 1`,
    [id, userId]
  );
  if (!rows[0]) throw new HttpError(404, 'Task not found'); // 404 (not 403) avoids leaking existence
  return rows[0];
}

export const listTasks = asyncHandler(async (req, res) => {
  const { q, status, priority, category, overdue, sort, order } = req.valid.query;

  const where = ['user_id = ?'];
  const params = [req.user.id];

  if (q) {
    const like = `%${escapeLike(q)}%`;
    where.push('(title LIKE ? OR description LIKE ? OR category LIKE ?)');
    params.push(like, like, like);
  }
  if (status) { where.push('status = ?'); params.push(status); }
  if (priority) { where.push('priority = ?'); params.push(priority); }
  if (category) { where.push('category = ?'); params.push(category); }
  if (overdue === 'true') where.push("due_date < CURDATE() AND status <> 'completed'");

  const direction = order === 'asc' ? 'ASC' : 'DESC';
  const orderBy =
    sort === 'due_date'
      ? `due_date IS NULL ASC, due_date ${direction}, id DESC` // tasks without a due date always last
      : `${SORTS[sort]} ${direction}, id DESC`;

  const [rows] = await pool.execute(
    `SELECT ${COLUMNS} FROM tasks WHERE ${where.join(' AND ')} ORDER BY ${orderBy} LIMIT 1000`,
    params
  );
  res.json({ tasks: rows });
});

export const getStats = asyncHandler(async (req, res) => {
  const [[row]] = await pool.execute(
    `SELECT
       COUNT(*)                                                          AS total,
       COALESCE(SUM(status = 'completed'), 0)                            AS completed,
       COALESCE(SUM(status = 'in_progress'), 0)                          AS in_progress,
       COALESCE(SUM(due_date < CURDATE() AND status <> 'completed'), 0)  AS overdue,
       COALESCE(SUM(due_date = CURDATE() AND status <> 'completed'), 0)  AS due_today
     FROM tasks WHERE user_id = ?`,
    [req.user.id]
  );
  const total = Number(row.total);
  const completed = Number(row.completed);
  res.json({
    stats: {
      total,
      completed,
      in_progress: Number(row.in_progress),
      overdue: Number(row.overdue),
      due_today: Number(row.due_today),
      completion_rate: total === 0 ? 0 : Math.round((completed / total) * 100),
    },
  });
});

export const listCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT DISTINCT category FROM tasks WHERE user_id = ? ORDER BY category ASC',
    [req.user.id]
  );
  res.json({ categories: rows.map((r) => r.category) });
});

export const getTask = asyncHandler(async (req, res) => {
  res.json({ task: await findOwnedTask(req.valid.params.id, req.user.id) });
});

export const createTask = asyncHandler(async (req, res) => {
  const t = req.valid.body;
  const [result] = await pool.execute(
    `INSERT INTO tasks (user_id, title, description, status, priority, category, due_date)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, t.title, t.description ?? null, t.status, t.priority, t.category, t.due_date ?? null]
  );
  res.status(201).json({ task: await findOwnedTask(result.insertId, req.user.id) });
});

const UPDATABLE = ['title', 'description', 'status', 'priority', 'category', 'due_date'];

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.valid.params;
  await findOwnedTask(id, req.user.id); // ownership check before touching anything

  const changes = req.valid.body;
  const sets = [];
  const params = [];
  for (const col of UPDATABLE) {            // column names come from this whitelist only
    if (Object.hasOwn(changes, col)) {
      sets.push(`${col} = ?`);
      params.push(changes[col]);
    }
  }
  params.push(id, req.user.id);

  await pool.execute(`UPDATE tasks SET ${sets.join(', ')} WHERE id = ? AND user_id = ?`, params);
  res.json({ task: await findOwnedTask(id, req.user.id) });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [
    req.valid.params.id,
    req.user.id,
  ]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Task not found');
  res.status(204).end();
});
