# Security Guide

## Built-In Safeguards

- **Password Hashing**: Passwords are salted with 16 random bytes and hashed using Node.js `crypto.scrypt` and verified with `crypto.timingSafeEqual`.
- **No Hardcoded Credentials**: Admin passwords never appear in source code. Set them via `ADMIN_PASSWORD` environment variable, `server/hostinger-setup.mjs`, or the locked one-time First-Run Admin Setup form.
- **Sessions & Cookies**: HMAC-SHA256 signed server-side sessions stored in HTTP-only cookies (`Secure; SameSite=None; Partitioned` on HTTPS, `HttpOnly; SameSite=Lax` on local HTTP).
- **CSRF Protection**: State-changing admin routes validate both `Origin` vs `Host` and the `X-Requested-With: KlikCMS` header.
- **Login Rate Limiting**: Max 5 failed login attempts per IP address per 15-minute window.
- **Parameterized SQL**: All MySQL reads/writes use prepared parameterized placeholders via `mysql2/promise`.
- **Safe Media Uploads**: Strictly validates MIME type and file extension (`jpg`, `jpeg`, `png`, `webp`, `gif`), enforces a 5 MB size cap, randomizes filenames, and verifies resolved paths remain inside the upload directory.
- **Safe URL Handling**: Dynamic links are validated to permit only `http:`, `https:`, `tel:`, `mailto:`, or relative `/` paths.

## Password Recovery Procedure

If you forget your admin password on Hostinger, connect via SSH and run:

```bash
ADMIN_USERNAME=owner ADMIN_PASSWORD="NewStrongPassword" node server/hostinger-setup.mjs
```

This safely overwrites the stored hash in MySQL without exposing passwords in Git or frontend code.
