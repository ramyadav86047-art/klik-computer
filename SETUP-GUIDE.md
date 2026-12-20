# Setup Guide

## 1. Environment Variables

Copy `.env.example` to `.env.local` (for local development) or set them in your Hostinger Node.js dashboard:

- `ADMIN_USERNAME` — Optional admin username (defaults to `admin` if `ADMIN_PASSWORD` is set).
- `ADMIN_PASSWORD` — Optional strong admin password. If left empty, `/admin` shows a one-time **First-Time Admin Setup** screen that hashes your password with `scrypt` and locks itself once claimed.
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` — Hostinger MySQL connection details.
- `SESSION_SECRET` — Random 32+ character secret used to sign session tokens.
- `UPLOAD_DIR` — Optional persistent absolute folder path for uploaded images (defaults to `./public/uploads`).

## 2. Running Locally

```bash
npm install
npm run dev
```

Visit `http://localhost:3000` for the public website and `http://localhost:3000/admin` for the Admin Dashboard.

## 3. Production Build

```bash
npm run build
npm run start
```
