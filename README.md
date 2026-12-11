# Taskflow — Full-Stack Task Manager

React (Vite) + Tailwind + Framer Motion · Express + JWT (HTTP-only cookie) · MySQL · Nginx + PM2 on AWS EC2.

## Local development
```bash
# 1. Database
mysql -u root -p < database/schema.sql

# 2. API  (http://localhost:5000)
cd server && cp .env.example .env     # fill in DB_* and JWT_SECRET
npm install && npm run dev

# 3. Web  (http://localhost:5173, proxies /api to :5000)
cd client && npm install && npm run dev
```

## Keyboard shortcuts
`N` new task · `/` search · `V` switch List/Board · `Esc` close dialog · `Ctrl/Cmd+Enter` save

## Production
See `deploy/DEPLOYMENT.md`.
