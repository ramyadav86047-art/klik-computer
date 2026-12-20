# Admin Dashboard Guide

Access the CMS at `/admin`.

## Draft, Preview & Publish Workflow

1. Every change you make updates the working **Draft** in memory until you click **Save Draft**.
2. Click **Preview Draft** to open `/?preview=1` and verify your unpublished edits privately.
3. Click **Publish Live** to promote the draft to the public site. All open visitor tabs refresh automatically via Server-Sent Events (`/api/content/stream`) without redeployment.

## Modules

- **Overview**: Real-time counts of active courses, gallery photos, enquiries, offer status, and storage backend.
- **Home Page**: Edit brand text, headline highlights, CTAs, intro video URL, hero workstation image, and bullet list.
- **Navigation**: Rename, reorder, hide/show header links and edit the CTA button label.
- **Courses**: Add, edit, delete, filter by category, toggle Featured top-10 row, edit syllabus lists, tile colors, icons, and optional course images.
- **About Us**: Edit description paragraphs, highlight checklist, button label, and laptop visual.
- **Gallery**: Upload real institute photographs, assign categories, add captions, hide/show, or delete.
- **1+1 Offer**: Edit heading, Hindi tagline, ribbon text, colors, WhatsApp message, banner image, disable temporarily, delete completely (layout expands cleanly), or restore default.
- **Features**: Add, rename, change icon, toggle visibility, or remove features.
- **Testimonials**: Add verified student reviews with ratings and optional photos. Intentionally starts empty until real reviews are added.
- **Contact Info**: Centralized phone number, WhatsApp number, default enquiry message, address, timings, email, Google Maps URL, and institute logo. Updates every Call, WhatsApp, and Directions link site-wide.
- **Enquiries**: Review submitted student admission enquiries, change follow-up status (`New`, `Contacted`, `Enrolled`, `Closed`), or delete.
- **Footer**: Edit tagline, copyright text, and link visibility toggles.
- **Theme & Motion**: Enable/disable global animations, shine sweeps, background drift, hover lifts, intensity (`Low`/`Medium`/`High`), and transition speed (`Fast`/`Normal`/`Smooth`).
- **SEO Settings**: Update title, meta description, keywords, and OpenGraph social share metadata.
- **Media Library**: Browse, upload, copy URLs, and delete uploaded images.
- **Backup & Restore**: Export/import complete JSON snapshots.
- **Security**: Change the admin password and view credential source details.
