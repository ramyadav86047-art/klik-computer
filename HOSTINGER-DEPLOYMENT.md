# Hostinger Deployment Guide

> **Hosting Plan Note**: Verify that your Hostinger plan supports **Node.js 20+** and **MySQL 8+**. Standard static-only shared plans without Node.js runtime cannot run server-side API routes or Admin authentication.

## 1. Create MySQL Database in Hostinger hPanel

1. Open **Databases → Management**.
2. Create a new MySQL database, username, and strong password.
3. Open **phpMyAdmin** and import `database/schema.sql` (or allow the app to create tables automatically on first boot).

## 2. Configure Environment Variables

In your Hostinger Node.js application settings, add:

```env
NODE_ENV=production
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=your_mysql_db_name
SESSION_SECRET=generate_a_long_random_secret_here
UPLOAD_DIR=/absolute/path/to/persistent/uploads
```

Optionally set `ADMIN_USERNAME` and `ADMIN_PASSWORD`, or run the CLI setup script below.

## 3. Build & Start

```bash
npm ci
npm run build
npm run start
```

## 4. Create the First Admin Account (via SSH)

```bash
ADMIN_USERNAME=owner ADMIN_PASSWORD="YourStrongPassword" node server/hostinger-setup.mjs
```

## 5. Custom Domain & HTTPS

1. Point your domain to your Hostinger app in hPanel.
2. Enable **SSL / HTTPS** (Let's Encrypt) so HTTP-only session cookies run securely over `HTTPS`.
3. Ensure `UPLOAD_DIR` points outside ephemeral build directories so uploaded gallery images persist across restarts and deployments.
