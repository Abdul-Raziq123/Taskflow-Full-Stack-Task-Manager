# Taskflow — AWS EC2 Deployment Guide

Stack on one Ubuntu EC2 instance: **Nginx** (serves the React build + reverse-proxies `/api`) → **Node/Express under PM2** → **MySQL** (localhost only).
Because the frontend and API share one origin, the HTTP-only auth cookie "just works" and CORS is a non-issue.

Assumes Ubuntu 22.04 or 24.04. Replace `YOUR_DOMAIN` and `<EC2_IP>` throughout.

---

## 1. Launch the instance

1. EC2 → **Launch instance** → Ubuntu Server 24.04 LTS, **t3.small** recommended (t3.micro works if you add swap, step 2).
2. Create/select a key pair (`.pem`), 20 GB gp3 storage.
3. **Security group** (inbound):
   | Port | Source | Why |
   |---|---|---|
   | 22 | **My IP** only | SSH |
   | 80 | 0.0.0.0/0 | HTTP (and Let's Encrypt challenge) |
   | 443 | 0.0.0.0/0 | HTTPS |

   **Never open 3306 or 5000.** MySQL and Node stay on localhost.
4. Allocate an **Elastic IP** and associate it with the instance (so the IP survives reboots).
5. DNS: create an `A` record for `YOUR_DOMAIN` (and `www`) → the Elastic IP.

## 2. First login and base setup

```bash
chmod 400 your-key.pem
ssh -i your-key.pem ubuntu@<EC2_IP>

sudo apt update && sudo apt upgrade -y
sudo timedatectl set-timezone Asia/Kolkata      # "due today"/"overdue" use the server's date

# Swap (needed to build the frontend on 1 GB instances)
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Host firewall (second layer behind the security group). Allow SSH BEFORE enabling!
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

## 3. Install Node 20, Nginx, MySQL, PM2

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx mysql-server git
sudo npm install -g pm2

node -v && nginx -v && mysql --version
```

## 4. MySQL: secure it, load the schema, create a least-privilege user

```bash
sudo systemctl enable --now mysql
sudo mysql_secure_installation
```
Suggested answers: validate-password **yes** (MEDIUM or STRONG), remove anonymous users **yes**, disallow root remote login **yes**, remove test DB **yes**, reload privileges **yes**.

Confirm MySQL listens on localhost only:
```bash
sudo ss -tlnp | grep 3306          # must show 127.0.0.1:3306 (or ::1), never 0.0.0.0
grep -R "bind-address" /etc/mysql/  # should be 127.0.0.1
```

Get the code onto the server (pick one):
```bash
sudo mkdir -p /var/www/taskflow && sudo chown ubuntu:ubuntu /var/www/taskflow
git clone https://github.com/<you>/<repo>.git /var/www/taskflow      # recommended
# or from your laptop:  scp -i key.pem -r task-manager/* ubuntu@<EC2_IP>:/var/www/taskflow/
```

Load the schema and create the app user:
```bash
cd /var/www/taskflow
sudo mysql < database/schema.sql

# edit the password in the file first:
nano deploy/mysql-setup.sql
sudo mysql < deploy/mysql-setup.sql
```
Test the app user: `mysql -u taskapp -p task_manager -e "SHOW TABLES;"`

## 5. Configure and start the backend (PM2)

```bash
cd /var/www/taskflow/server
cp .env.example .env
nano .env
```
Set at least:
```
NODE_ENV=production
PORT=5000
CORS_ORIGIN=https://YOUR_DOMAIN
DB_USER=taskapp
DB_PASSWORD=<the password from mysql-setup.sql>
JWT_SECRET=<output of: node -e "console.log(require('crypto').randomBytes(64).toString('hex'))">
COOKIE_SECURE=false      # flip to true after HTTPS is working (step 8)
```
Lock the file down and start:
```bash
chmod 600 .env
npm ci --omit=dev
pm2 start ecosystem.config.cjs --env production
curl http://127.0.0.1:5000/api/health        # {"status":"ok"}

# survive reboots
pm2 save
pm2 startup systemd                          # run the sudo command it prints
```
Optional log rotation: `pm2 install pm2-logrotate`

## 6. Build the frontend

```bash
cd /var/www/taskflow/client
npm ci
npm run build          # outputs client/dist
```
(Leave `VITE_API_URL` unset: the app calls `/api` on the same domain.)

## 7. Nginx

```bash
sudo cp /var/www/taskflow/deploy/nginx.conf /etc/nginx/sites-available/taskflow
sudo sed -i 's/YOUR_DOMAIN/your-actual-domain.com/g' /etc/nginx/sites-available/taskflow
sudo ln -s /etc/nginx/sites-available/taskflow /etc/nginx/sites-enabled/taskflow
sudo rm -f /etc/nginx/sites-enabled/default

sudo nginx -t && sudo systemctl reload nginx
```
Nginx runs as `www-data` and must traverse the path to `dist`. If you get 403/404 on static files: `sudo chmod o+x /var/www /var/www/taskflow` (and check `ls -ld` on each parent).

Visit `http://YOUR_DOMAIN` — you should see the login page.

**No domain?** Use `server_name _;` and browse to `http://<EC2_IP>`. Let's Encrypt cannot issue certificates for bare IPs, so you will stay on HTTP with `COOKIE_SECURE=false` (fine for a demo, not for real users).

## 8. HTTPS (Let's Encrypt)

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d YOUR_DOMAIN -d www.YOUR_DOMAIN --redirect -m you@example.com --agree-tos
sudo certbot renew --dry-run        # auto-renewal is installed as a systemd timer
```
Now enable secure cookies and restart the API:
```bash
cd /var/www/taskflow/server
sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=true/' .env
pm2 restart taskflow-api --update-env
```
Optionally add HSTS inside the 443 server block:
`add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`

## 9. Verify

```bash
curl -s https://YOUR_DOMAIN/api/health                       # {"status":"ok"}
curl -si https://YOUR_DOMAIN/api/tasks | head -1             # HTTP/2 401  (auth enforced)
pm2 status                                                   # taskflow-api: online
sudo systemctl status nginx mysql --no-pager | grep Active
```
Then in the browser: register → create a task (press `N`) → refresh → still logged in. DevTools → Application → Cookies: `tm_token` should be **HttpOnly** and **Secure**.

## 10. Day-2 operations

**Deploy an update**
```bash
cd /var/www/taskflow && bash deploy/deploy.sh
```

**Logs**
```bash
pm2 logs taskflow-api --lines 100
sudo tail -f /var/log/nginx/error.log
```

**Backups** (daily at 02:30, 14-day retention)
```bash
# one-time: let your shell user dump without a password prompt
sudo mysql -e "CREATE USER 'backup'@'localhost' IDENTIFIED BY 'CHANGE_ME'; GRANT SELECT, LOCK TABLES, SHOW VIEW, TRIGGER, PROCESS ON *.* TO 'backup'@'localhost';"
printf "[client]\nuser=backup\npassword=CHANGE_ME\n" > ~/.my.cnf && chmod 600 ~/.my.cnf

(crontab -l 2>/dev/null; echo "30 2 * * * /var/www/taskflow/deploy/backup.sh") | crontab -
```
Copy backups off the box (e.g. `aws s3 cp` to a private bucket) — a backup on the same disk is not a disaster-recovery plan.

**Rollback**: `git checkout <previous-commit> && bash deploy/deploy.sh`

## 11. Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| `502 Bad Gateway` on `/api` | API is down: `pm2 logs taskflow-api`; check `.env` and DB credentials |
| API exits with "Invalid environment configuration" | Missing/short `JWT_SECRET` or a missing `.env` value |
| Login succeeds but you're bounced back to login | `COOKIE_SECURE=true` while still on HTTP — or `false` on HTTPS is fine, but `true` needs HTTPS |
| `403` for static files | Nginx can't traverse the path: `chmod o+x` on parent dirs |
| Blank page after deploy | Hard refresh; confirm `client/dist/index.html` exists and Nginx `root` matches |
| `ER_ACCESS_DENIED_ERROR` | Password in `.env` doesn't match `mysql-setup.sql`; re-run `ALTER USER` |
| Vite build killed | Out of memory — add swap (step 2) or build locally and `scp` the `dist/` folder |
| Too many requests (429) | Rate limiter; behind Nginx `trust proxy` is already set so IPs are per-client |

## 12. Hardening checklist

- [ ] SSH restricted to your IP in the security group; password login disabled (`PasswordAuthentication no`)
- [ ] 3306 and 5000 not exposed publicly
- [ ] `.env` is `chmod 600` and not committed to git
- [ ] `JWT_SECRET` is 64+ random bytes, `COOKIE_SECURE=true` on HTTPS
- [ ] App DB user has only SELECT/INSERT/UPDATE/DELETE
- [ ] `unattended-upgrades` enabled: `sudo apt install unattended-upgrades`
- [ ] Backups run and have been test-restored once
