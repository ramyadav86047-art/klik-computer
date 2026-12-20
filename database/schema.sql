-- Klik Computer — Hostinger MySQL 8+ Database Schema
-- Execute this file once in Hostinger phpMyAdmin or via MySQL CLI.
-- Note: The Next.js server repository also auto-creates these tables on first boot
-- when DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME environment variables are configured.

CREATE TABLE IF NOT EXISTS site_content_snapshots (
  snapshot_key VARCHAR(32) NOT NULL PRIMARY KEY,
  version INT NOT NULL DEFAULT 1,
  payload LONGTEXT NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admission_enquiries (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  student_name VARCHAR(160) NOT NULL,
  mobile_number VARCHAR(32) NOT NULL,
  course_name VARCHAR(160) NOT NULL,
  message TEXT,
  status ENUM('new', 'contacted', 'enrolled', 'closed') NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_enquiries_status_created (status, created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS admin_accounts (
  id INT NOT NULL PRIMARY KEY,
  username VARCHAR(80) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
