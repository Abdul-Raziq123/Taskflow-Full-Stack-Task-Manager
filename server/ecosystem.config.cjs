// PM2 process file. Start with:  pm2 start ecosystem.config.cjs --env production
// Secrets are read from server/.env by dotenv (never put them in this file).
module.exports = {
  apps: [
    {
      name: 'taskflow-api',
      script: 'src/server.js',
      cwd: __dirname,
      instances: 1,            // keep 1: the rate limiter store is in-memory per process
      exec_mode: 'fork',
      autorestart: true,
      max_memory_restart: '300M',
      kill_timeout: 10000,     // matches the graceful-shutdown window in server.js
      min_uptime: '10s',
      max_restarts: 10,
      time: true,              // timestamps in logs
      env: { NODE_ENV: 'development' },
      env_production: { NODE_ENV: 'production' },
    },
  ],
};
