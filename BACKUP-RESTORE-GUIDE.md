# Backup & Restore Guide

## Exporting a Backup from Admin Dashboard

1. Sign in at `/admin`.
2. Go to **Backup & Restore**.
3. Click **Download Full Backup (.json)**.

The exported JSON includes your current draft, published content, version metadata, and timestamp.

## Restoring a Backup

1. Open `/admin` → **Backup & Restore**.
2. Click **Restore from Backup File** and choose your `.json` snapshot.
3. Confirm the dialog to restore and publish the snapshot live.

## Backing Up MySQL & Uploaded Photos on Hostinger

- **Database**: Use Hostinger hPanel → **Databases → phpMyAdmin → Export** (SQL format) periodically.
- **Media Files**: Download the contents of `UPLOAD_DIR` (or `public/uploads`) via Hostinger File Manager or SFTP.
