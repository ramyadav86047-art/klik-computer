# Klik Computer Classes — Website & Admin CMS

Production-ready, responsive website and complete Content Management System for **Klik Computer Classes**, Nallasopara East, Maharashtra, India.

## Key Highlights

- **Public Website (`/`)**: Requires no login. Displays hero banner, 26 courses across 4 categories (Basic Courses, Design & Manufacturing, Advanced Programming, Other Courses), About Us, optional **1 + 1 Offer**, Features, Gallery with lightbox, Testimonials slider (empty until real reviews are added), Admission Enquiry form, and centralized contact bar.
- **Complete Admin CMS (`/admin`)**: Protected single-administrator panel with Draft/Preview/Publish workflow, 16 management modules, Admission Enquiries inbox, Media Library uploads, Animation/Shine settings, and Backup & Restore.
- **Dual-Mode Persistence**: Automatically uses **Hostinger MySQL** (`mysql2/promise` with parameterized SQL) when `DB_HOST`, `DB_USER`, `DB_PASSWORD`, and `DB_NAME` are set, and uses a local persistent JSON store (`data/cms-store.json`) in preview environments without MySQL.
- **Live Updates**: Publishing in `/admin` notifies open public browser tabs automatically via Server-Sent Events (`/api/content/stream`) plus lightweight fallback polling.

## Documentation Index

- `SETUP-GUIDE.md` — Local setup and environment variables
- `ADMIN-GUIDE.md` — Using all `/admin` modules & draft/publish workflow
- `SECTION-EDITING-GUIDE.md` — Component map, section IDs & code-level editing
- `HOSTINGER-DEPLOYMENT.md` — Deploying on Hostinger Node.js + MySQL
- `DATABASE-STRUCTURE.md` — MySQL schema & tables
- `SECURITY-GUIDE.md` — Password hashing, cookies, rate limiting & hardening
- `BACKUP-RESTORE-GUIDE.md` — Exporting & restoring website snapshots
