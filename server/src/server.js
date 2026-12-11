import { app } from './app.js';
import { env } from './config/env.js';
import { pool, verifyDbConnection } from './config/db.js';

try {
  await verifyDbConnection();
  console.log('MySQL connection OK');
} catch (err) {
  console.error('Cannot connect to MySQL:', err.message);
  process.exit(1);
}

const server = app.listen(env.PORT, () => {
  console.log(`API listening on :${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
