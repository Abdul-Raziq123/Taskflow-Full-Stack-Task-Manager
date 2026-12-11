import bcrypt from 'bcryptjs';
import { pool } from '../config/db.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { COOKIE_NAME, cookieOptions, signToken } from '../middleware/auth.js';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// Compared against when the email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-placeholder', env.BCRYPT_ROUNDS);

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

function issueSession(res, userId) {
  res.cookie(COOKIE_NAME, signToken(userId), { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.valid.body;
  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);

  let result;
  try {
    [result] = await pool.execute(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw new HttpError(409, 'An account with this email already exists');
    throw err;
  }

  issueSession(res, result.insertId);
  res.status(201).json({ user: { id: result.insertId, name, email } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;
  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  const user = rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Invalid email or password');

  issueSession(res, user.id);
  res.json({ user: publicUser(user) });
});

export const logout = (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
};

export const me = asyncHandler(async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email FROM users WHERE id = ? LIMIT 1',
    [req.user.id]
  );
  if (!rows[0]) throw new HttpError(401, 'Account no longer exists');
  res.json({ user: rows[0] });
});
