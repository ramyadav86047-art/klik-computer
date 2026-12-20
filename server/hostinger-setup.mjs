#!/usr/bin/env node
/**
 * Klik Computer — Safe First-Admin Setup Script for Hostinger MySQL
 *
 * Usage (via SSH inside your Hostinger Node.js environment):
 *   ADMIN_USERNAME=owner ADMIN_PASSWORD="StrongPasswordHere" node server/hostinger-setup.mjs
 *
 * Never commit passwords to GitHub. Pass them only via environment variables.
 */
import crypto from 'crypto';
import mysql from 'mysql2/promise';

const username = (process.env.ADMIN_USERNAME || '').trim();
const password = process.env.ADMIN_PASSWORD || '';

if (!username || username.length < 3) {
  console.error('Error: Set ADMIN_USERNAME (min 3 chars).');
  process.exit(1);
}
if (!password || password.length < 8) {
  console.error('Error: Set ADMIN_PASSWORD (min 8 chars).');
  process.exit(1);
}
if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_NAME) {
  console.error('Error: Set DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME.');
  process.exit(1);
}

const salt = crypto.randomBytes(16).toString('hex');
const derived = crypto.scryptSync(password, salt, 64).toString('hex');
const passwordHash = `scrypt:${salt}:${derived}`;

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
});

try {
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS admin_accounts (
      id INT PRIMARY KEY,
      username VARCHAR(80) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await connection.execute(
    `INSERT INTO admin_accounts (id, username, password_hash)
     VALUES (1, ?, ?)
     ON DUPLICATE KEY UPDATE username = VALUES(username), password_hash = VALUES(password_hash)`,
    [username, passwordHash]
  );

  console.log(`Admin account "${username}" has been securely configured in MySQL.`);
} finally {
  await connection.end();
}
