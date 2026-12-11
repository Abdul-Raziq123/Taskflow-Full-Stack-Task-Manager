-- Run AFTER loading database/schema.sql, as MySQL root:   sudo mysql < deploy/mysql-setup.sql
-- 1) Edit the password below first (generate one: openssl rand -base64 24)
-- 2) Put the same password in server/.env as DB_PASSWORD

CREATE USER IF NOT EXISTS 'taskapp'@'localhost' IDENTIFIED BY 'CHANGE_ME_STRONG_PASSWORD';

-- Least privilege: the app only needs DML on its own database (no DROP/ALTER/GRANT, no other schemas)
GRANT SELECT, INSERT, UPDATE, DELETE ON task_manager.* TO 'taskapp'@'localhost';
FLUSH PRIVILEGES;

SHOW GRANTS FOR 'taskapp'@'localhost';
