# Database Structure

The schema in `database/schema.sql` defines three InnoDB tables (`utf8mb4_unicode_ci`):

## `site_content_snapshots`
Stores separate **draft** and **published** JSON snapshots so unpublished edits are never exposed to public visitors.

- `snapshot_key` (`VARCHAR(32)`, PK) — `'draft'` or `'published'`
- `version` (`INT`) — Monotonic version number incremented on each publish
- `payload` (`LONGTEXT`) — Full structured `SiteContent` JSON
- `updated_at` (`DATETIME`) — Automatic modification timestamp

## `admission_enquiries`
Stores student enquiries submitted through the public Admission Enquiry form.

- `id` (`VARCHAR(64)`, PK)
- `student_name` (`VARCHAR(160)`)
- `mobile_number` (`VARCHAR(32)`)
- `course_name` (`VARCHAR(160)`)
- `message` (`TEXT`)
- `status` (`ENUM('new', 'contacted', 'enrolled', 'closed')`)
- `created_at` (`DATETIME`)

## `admin_accounts`
Stores the single authorized administrator account.

- `id` (`INT`, PK) — Fixed at `1`
- `username` (`VARCHAR(80)`, UNIQUE)
- `password_hash` (`VARCHAR(255)`) — Salted `scrypt` hash (`scrypt:<salt>:<derived>`)
- `updated_at` (`DATETIME`)

All queries in `lib/db/repository.ts` use strictly parameterized SQL statements (`?` placeholders) via `mysql2/promise`.
