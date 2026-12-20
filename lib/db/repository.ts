import fs from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';
import type {
  AdmissionEnquiry,
  CmsStoreState,
  ContentVersionRecord,
  SiteContent,
  SocialLinkItem,
} from '../cms-types';
import { cloneContent, defaultSiteContent } from '../default-content';
import { normalizeAndSortNavItems } from '../navigation-order';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.join(DATA_DIR, 'cms-store.json');

function isMysqlConfigured(): boolean {
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_USER &&
      process.env.DB_NAME
  );
}

let mysqlPool: mysql.Pool | null = null;
let mysqlSchemaReady = false;

function getMysqlPool(): mysql.Pool {
  if (!mysqlPool) {
    mysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return mysqlPool;
}

async function ensureMysqlSchema(): Promise<void> {
  if (mysqlSchemaReady) return;
  const pool = getMysqlPool();
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS site_content_snapshots (
      snapshot_key VARCHAR(32) PRIMARY KEY,
      version INT NOT NULL DEFAULT 1,
      payload LONGTEXT NOT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS admission_enquiries (
      id VARCHAR(64) PRIMARY KEY,
      student_name VARCHAR(160) NOT NULL,
      mobile_number VARCHAR(32) NOT NULL,
      course_name VARCHAR(160) NOT NULL,
      message TEXT,
      status VARCHAR(32) NOT NULL DEFAULT 'new',
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS admin_accounts (
      id INT PRIMARY KEY,
      username VARCHAR(80) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);
  mysqlSchemaReady = true;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function atomicWriteJson(filePath: string, data: unknown): void {
  ensureDataDir();
  const tempPath = `${filePath}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

function readLocalStore(): CmsStoreState {
  ensureDataDir();
  if (!fs.existsSync(STORE_FILE)) {
    const initial: CmsStoreState = {
      draft: cloneContent(defaultSiteContent),
      published: cloneContent(defaultSiteContent),
      enquiries: [],
    };
    atomicWriteJson(STORE_FILE, initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<CmsStoreState>;
    return {
      draft: parsed.draft ? mergeWithFallback(parsed.draft) : cloneContent(defaultSiteContent),
      published: parsed.published
        ? mergeWithFallback(parsed.published)
        : cloneContent(defaultSiteContent),
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return {
      draft: cloneContent(defaultSiteContent),
      published: cloneContent(defaultSiteContent),
      enquiries: [],
      history: [],
    };
  }
}

function mergeWithFallback(input: SiteContent): SiteContent {
  const incomingNav = Array.isArray(input.navigation?.items)
    ? input.navigation.items
    : defaultSiteContent.navigation.items;

  // Ensure the Service tab exists when upgrading from an older saved snapshot
  const hasServiceNav = incomingNav.some((item) => item.id === 'nav-service' || item.href === '/service');
  const rawMergedNav = hasServiceNav
    ? incomingNav
    : [
        ...incomingNav.slice(0, 2),
        { id: 'nav-service', label: 'Service', href: '/service', visible: true, order: 3 },
        ...incomingNav.slice(2).map((item, idx) => ({ ...item, order: idx + 4 })),
      ];
  const mergedNav = normalizeAndSortNavItems(rawMergedNav);

  const incomingServices = input.services;
  const mergedServices = incomingServices
    ? {
        ...cloneContent(defaultSiteContent.services),
        ...incomingServices,
        homeCards: Array.isArray(incomingServices.homeCards)
          ? incomingServices.homeCards
          : cloneContent(defaultSiteContent.services.homeCards),
        categories: Array.isArray(incomingServices.categories)
          ? incomingServices.categories
          : cloneContent(defaultSiteContent.services.categories),
        gallery: Array.isArray(incomingServices.gallery)
          ? incomingServices.gallery
          : cloneContent(defaultSiteContent.services.gallery),
        whyItems: Array.isArray(incomingServices.whyItems)
          ? incomingServices.whyItems
          : cloneContent(defaultSiteContent.services.whyItems),
      }
    : cloneContent(defaultSiteContent.services);

  const incomingBanner = input.heroBanner;
  const mergedHeroBanner = incomingBanner
    ? {
        training: {
          ...cloneContent(defaultSiteContent.heroBanner.training),
          ...(incomingBanner.training || {}),
          imageOpacity:
            typeof incomingBanner.training?.imageOpacity === 'number'
              ? Math.max(0, Math.min(100, incomingBanner.training.imageOpacity))
              : defaultSiteContent.heroBanner.training.imageOpacity,
          overlayOpacity:
            typeof incomingBanner.training?.overlayOpacity === 'number'
              ? Math.max(0, Math.min(100, incomingBanner.training.overlayOpacity))
              : defaultSiteContent.heroBanner.training.overlayOpacity,
          highlights: Array.isArray(incomingBanner.training?.highlights)
            ? incomingBanner.training.highlights
            : cloneContent(defaultSiteContent.heroBanner.training.highlights),
        },
        repair: {
          ...cloneContent(defaultSiteContent.heroBanner.repair),
          ...(incomingBanner.repair || {}),
          imageOpacity:
            typeof incomingBanner.repair?.imageOpacity === 'number'
              ? Math.max(0, Math.min(100, incomingBanner.repair.imageOpacity))
              : defaultSiteContent.heroBanner.repair.imageOpacity,
          overlayOpacity:
            typeof incomingBanner.repair?.overlayOpacity === 'number'
              ? Math.max(0, Math.min(100, incomingBanner.repair.overlayOpacity))
              : defaultSiteContent.heroBanner.repair.overlayOpacity,
          items: Array.isArray(incomingBanner.repair?.items)
            ? incomingBanner.repair.items
            : cloneContent(defaultSiteContent.heroBanner.repair.items),
        },
        trustBar: {
          ...cloneContent(defaultSiteContent.heroBanner.trustBar),
          ...(incomingBanner.trustBar || {}),
          items: Array.isArray(incomingBanner.trustBar?.items)
            ? incomingBanner.trustBar.items
            : cloneContent(defaultSiteContent.heroBanner.trustBar.items),
        },
        design: {
          ...cloneContent(defaultSiteContent.heroBanner.design),
          ...(incomingBanner.design || {}),
        },
      }
    : cloneContent(defaultSiteContent.heroBanner);

  // Strip legacy "Klik Computer Classes" branding if present in older snapshots
  const cleanBrand = (val?: string) =>
    typeof val === 'string' ? val.replace(/Klik Computer Classes/gi, 'Klik Computer') : '';

  const mergedContact = {
    ...defaultSiteContent.contact,
    ...(input.contact || {}),
    instituteName: cleanBrand(input.contact?.instituteName) || defaultSiteContent.contact.instituteName,
    whatsappDefaultMessage:
      cleanBrand(input.contact?.whatsappDefaultMessage) ||
      defaultSiteContent.contact.whatsappDefaultMessage,
    email:
      input.contact?.email === 'info@klikcomputerclasses.in'
        ? 'info@klikcomputer.in'
        : input.contact?.email || defaultSiteContent.contact.email,
    logoUrl: input.contact?.logoUrl?.trim() || defaultSiteContent.contact.logoUrl,
    socials: {
      ...defaultSiteContent.contact.socials,
      ...(input.contact?.socials || {}),
    },
    socialLinks: (
      Array.isArray(input.contact?.socialLinks) && input.contact.socialLinks.length > 0
        ? [...input.contact.socialLinks]
            .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
            .map((item, idx) => ({ ...item, order: idx + 1 }))
        : [
            {
              id: 'soc-youtube',
              platform: 'youtube',
              label: 'YouTube',
              url: input.contact?.socials?.youtube || defaultSiteContent.contact.socials.youtube,
              visible: true,
              order: 1,
            },
            {
              id: 'soc-instagram',
              platform: 'instagram',
              label: 'Instagram',
              url:
                input.contact?.socials?.instagram ||
                defaultSiteContent.contact.socials.instagram ||
                'https://www.instagram.com',
              visible: true,
              order: 2,
            },
            {
              id: 'soc-maps',
              platform: 'google_maps',
              label: 'Google Maps',
              url:
                input.contact?.googleMapsUrl ||
                input.contact?.socials?.google ||
                defaultSiteContent.contact.googleMapsUrl,
              visible: true,
              order: 3,
            },
          ]
    ) as SocialLinkItem[],
  };

  return {
    ...cloneContent(defaultSiteContent),
    ...input,
    navigation: {
      ...defaultSiteContent.navigation,
      ...(input.navigation || {}),
      items: mergedNav,
    },
    hero: { ...defaultSiteContent.hero, ...(input.hero || {}) },
    heroBanner: mergedHeroBanner,
    coursesSection: { ...defaultSiteContent.coursesSection, ...(input.coursesSection || {}) },
    courses: Array.isArray(input.courses) ? input.courses : defaultSiteContent.courses,
    services: mergedServices,
    about: {
      ...defaultSiteContent.about,
      ...(input.about || {}),
      title: cleanBrand(input.about?.title) || defaultSiteContent.about.title,
      imageUrl: input.about?.imageUrl?.trim() || defaultSiteContent.about.imageUrl,
    },
    offer: { ...defaultSiteContent.offer, ...(input.offer || {}) },
    offerBanner: {
      ...cloneContent(defaultSiteContent.offerBanner),
      ...(input.offerBanner || {}),
    },
    admissionPopup: {
      ...cloneContent(defaultSiteContent.admissionPopup),
      ...(input.admissionPopup || {}),
    },
    promoOffers: Array.isArray(input.promoOffers)
      ? input.promoOffers
      : cloneContent(defaultSiteContent.promoOffers),
    featuresSection: { ...defaultSiteContent.featuresSection, ...(input.featuresSection || {}) },
    features: Array.isArray(input.features) ? input.features : defaultSiteContent.features,
    gallerySection: { ...defaultSiteContent.gallerySection, ...(input.gallerySection || {}) },
    gallery: Array.isArray(input.gallery) ? input.gallery : defaultSiteContent.gallery,
    testimonialsSection: {
      ...defaultSiteContent.testimonialsSection,
      ...(input.testimonialsSection || {}),
    },
    testimonials: Array.isArray(input.testimonials) ? input.testimonials : [],
    contact: mergedContact,
    footer: {
      ...defaultSiteContent.footer,
      ...(input.footer || {}),
      copyrightText:
        cleanBrand(input.footer?.copyrightText) || defaultSiteContent.footer.copyrightText,
    },
    theme: {
      ...defaultSiteContent.theme,
      ...(input.theme || {}),
      logoAnimation: {
        ...defaultSiteContent.theme.logoAnimation,
        ...(input.theme?.logoAnimation || {}),
      },
    },
    seo: {
      ...defaultSiteContent.seo,
      ...(input.seo || {}),
      title: cleanBrand(input.seo?.title) || defaultSiteContent.seo.title,
      ogTitle: cleanBrand(input.seo?.ogTitle) || defaultSiteContent.seo.ogTitle,
    },
  };
}

export async function getStorageMode(): Promise<'mysql' | 'local-json'> {
  return isMysqlConfigured() ? 'mysql' : 'local-json';
}

export async function getPublishedContent(): Promise<SiteContent> {
  if (isMysqlConfigured()) {
    try {
      await ensureMysqlSchema();
      const pool = getMysqlPool();
      const [rows] = await pool.execute<mysql.RowDataPacket[]>(
        'SELECT payload FROM site_content_snapshots WHERE snapshot_key = ?',
        ['published']
      );
      if (rows.length > 0 && rows[0].payload) {
        return mergeWithFallback(JSON.parse(String(rows[0].payload)) as SiteContent);
      }
      const initial = cloneContent(defaultSiteContent);
      await pool.execute(
        'INSERT INTO site_content_snapshots (snapshot_key, version, payload) VALUES (?, ?, ?)',
        ['published', initial.version, JSON.stringify(initial)]
      );
      return initial;
    } catch {
      return cloneContent(defaultSiteContent);
    }
  }
  return readLocalStore().published;
}

export async function getDraftContent(): Promise<SiteContent> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT payload FROM site_content_snapshots WHERE snapshot_key = ?',
      ['draft']
    );
    if (rows.length > 0 && rows[0].payload) {
      return mergeWithFallback(JSON.parse(String(rows[0].payload)) as SiteContent);
    }
    const published = await getPublishedContent();
    await pool.execute(
      'INSERT INTO site_content_snapshots (snapshot_key, version, payload) VALUES (?, ?, ?)',
      ['draft', published.version, JSON.stringify(published)]
    );
    return published;
  }
  return readLocalStore().draft;
}

export async function saveDraftContent(content: SiteContent): Promise<SiteContent> {
  const next = mergeWithFallback({
    ...content,
    updatedAt: new Date().toISOString(),
  });
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    await pool.execute(
      `INSERT INTO site_content_snapshots (snapshot_key, version, payload)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE version = VALUES(version), payload = VALUES(payload)`,
      ['draft', next.version, JSON.stringify(next)]
    );
    return next;
  }
  const store = readLocalStore();
  store.draft = next;
  atomicWriteJson(STORE_FILE, store);
  return next;
}

const MAX_HISTORY_RECORDS = 10;

async function pushHistorySnapshot(previous: SiteContent): Promise<void> {
  const entry: ContentVersionRecord = {
    version: previous.version || 1,
    publishedAt: previous.publishedAt || previous.updatedAt || new Date().toISOString(),
    summary: `Version ${previous.version || 1}`,
    snapshot: cloneContent(previous),
  };

  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT payload FROM site_content_snapshots WHERE snapshot_key = ?',
      ['history']
    );
    let existing: ContentVersionRecord[] = [];
    if (rows.length > 0 && rows[0].payload) {
      try {
        const parsed = JSON.parse(String(rows[0].payload));
        if (Array.isArray(parsed)) existing = parsed as ContentVersionRecord[];
      } catch {
        existing = [];
      }
    }
    const nextHistory = [entry, ...existing.filter((h) => h.version !== entry.version)].slice(
      0,
      MAX_HISTORY_RECORDS
    );
    await pool.execute(
      `INSERT INTO site_content_snapshots (snapshot_key, version, payload)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE version = VALUES(version), payload = VALUES(payload)`,
      ['history', entry.version, JSON.stringify(nextHistory)]
    );
    return;
  }

  const store = readLocalStore();
  const existing = Array.isArray(store.history) ? store.history : [];
  store.history = [entry, ...existing.filter((h) => h.version !== entry.version)].slice(
    0,
    MAX_HISTORY_RECORDS
  );
  atomicWriteJson(STORE_FILE, store);
}

export async function listVersionHistory(): Promise<Array<{ version: number; publishedAt: string; summary: string }>> {
  let list: ContentVersionRecord[] = [];
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT payload FROM site_content_snapshots WHERE snapshot_key = ?',
      ['history']
    );
    if (rows.length > 0 && rows[0].payload) {
      try {
        const parsed = JSON.parse(String(rows[0].payload));
        if (Array.isArray(parsed)) list = parsed as ContentVersionRecord[];
      } catch {
        list = [];
      }
    }
  } else {
    const store = readLocalStore();
    list = Array.isArray(store.history) ? store.history : [];
  }
  return list.map(({ version, publishedAt, summary }) => ({ version, publishedAt, summary }));
}

export async function restoreVersionToDraft(versionNumber: number): Promise<SiteContent | null> {
  let list: ContentVersionRecord[] = [];
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT payload FROM site_content_snapshots WHERE snapshot_key = ?',
      ['history']
    );
    if (rows.length > 0 && rows[0].payload) {
      try {
        const parsed = JSON.parse(String(rows[0].payload));
        if (Array.isArray(parsed)) list = parsed as ContentVersionRecord[];
      } catch {
        list = [];
      }
    }
  } else {
    const store = readLocalStore();
    list = Array.isArray(store.history) ? store.history : [];
  }

  const found = list.find((h) => h.version === versionNumber);
  if (!found) return null;

  const currentPublished = await getPublishedContent();
  const restoredDraft = mergeWithFallback({
    ...cloneContent(found.snapshot),
    version: currentPublished.version || found.version,
    updatedAt: new Date().toISOString(),
  });
  return saveDraftContent(restoredDraft);
}

export async function publishDraftContent(): Promise<SiteContent> {
  const previousPublished = await getPublishedContent();
  await pushHistorySnapshot(previousPublished);

  const draft = await getDraftContent();
  const nextPublished: SiteContent = {
    ...cloneContent(draft),
    version: Math.max(previousPublished.version || 1, draft.version || 1) + 1,
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  };

  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    await pool.execute(
      `INSERT INTO site_content_snapshots (snapshot_key, version, payload)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE version = VALUES(version), payload = VALUES(payload)`,
      ['published', nextPublished.version, JSON.stringify(nextPublished)]
    );
    await pool.execute(
      `INSERT INTO site_content_snapshots (snapshot_key, version, payload)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE version = VALUES(version), payload = VALUES(payload)`,
      ['draft', nextPublished.version, JSON.stringify(nextPublished)]
    );
    return nextPublished;
  }

  const store = readLocalStore();
  store.draft = nextPublished;
  store.published = cloneContent(nextPublished);
  atomicWriteJson(STORE_FILE, store);
  return nextPublished;
}

export async function restoreFullBackup(payload: SiteContent): Promise<{ draft: SiteContent; published: SiteContent }> {
  const safeContent = mergeWithFallback({
    ...payload,
    version: (payload.version || 1) + 1,
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  });
  await saveDraftContent(safeContent);
  const published = await publishDraftContent();
  return { draft: published, published };
}

export async function listEnquiries(): Promise<AdmissionEnquiry[]> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT id, student_name, mobile_number, course_name, message, status, created_at FROM admission_enquiries ORDER BY created_at DESC LIMIT 500'
    );
    return rows.map((row) => ({
      id: String(row.id),
      studentName: String(row.student_name),
      mobileNumber: String(row.mobile_number),
      courseName: String(row.course_name),
      message: String(row.message || ''),
      status: (row.status as AdmissionEnquiry['status']) || 'new',
      createdAt: new Date(row.created_at).toISOString(),
    }));
  }
  return readLocalStore().enquiries;
}

export async function addEnquiry(entry: Omit<AdmissionEnquiry, 'id' | 'status' | 'createdAt'>): Promise<AdmissionEnquiry> {
  const created: AdmissionEnquiry = {
    id: `enq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    studentName: entry.studentName.trim(),
    mobileNumber: entry.mobileNumber.trim(),
    courseName: entry.courseName.trim(),
    message: entry.message.trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    await pool.execute(
      `INSERT INTO admission_enquiries (id, student_name, mobile_number, course_name, message, status)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [created.id, created.studentName, created.mobileNumber, created.courseName, created.message, created.status]
    );
    return created;
  }

  const store = readLocalStore();
  store.enquiries = [created, ...store.enquiries].slice(0, 500);
  atomicWriteJson(STORE_FILE, store);
  return created;
}

export async function updateEnquiryStatus(
  id: string,
  status: AdmissionEnquiry['status']
): Promise<boolean> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [result] = await pool.execute<mysql.ResultSetHeader>(
      'UPDATE admission_enquiries SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }
  const store = readLocalStore();
  const idx = store.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return false;
  store.enquiries[idx].status = status;
  atomicWriteJson(STORE_FILE, store);
  return true;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [result] = await pool.execute<mysql.ResultSetHeader>(
      'DELETE FROM admission_enquiries WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }
  const store = readLocalStore();
  const before = store.enquiries.length;
  store.enquiries = store.enquiries.filter((e) => e.id !== id);
  if (store.enquiries.length === before) return false;
  atomicWriteJson(STORE_FILE, store);
  return true;
}

export interface StoredAdminRecord {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

const ADMIN_FILE = path.join(DATA_DIR, 'admin-auth.json');

export async function getStoredAdmin(): Promise<StoredAdminRecord | null> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    const [rows] = await pool.execute<mysql.RowDataPacket[]>(
      'SELECT username, password_hash, updated_at FROM admin_accounts WHERE id = 1 LIMIT 1'
    );
    if (rows.length === 0) return null;
    return {
      username: String(rows[0].username),
      passwordHash: String(rows[0].password_hash),
      updatedAt: new Date(rows[0].updated_at).toISOString(),
    };
  }
  ensureDataDir();
  if (!fs.existsSync(ADMIN_FILE)) return null;
  try {
    return JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8')) as StoredAdminRecord;
  } catch {
    return null;
  }
}

export async function saveStoredAdmin(record: StoredAdminRecord): Promise<void> {
  if (isMysqlConfigured()) {
    await ensureMysqlSchema();
    const pool = getMysqlPool();
    await pool.execute(
      `INSERT INTO admin_accounts (id, username, password_hash)
       VALUES (1, ?, ?)
       ON DUPLICATE KEY UPDATE username = VALUES(username), password_hash = VALUES(password_hash)`,
      [record.username, record.passwordHash]
    );
    return;
  }
  atomicWriteJson(ADMIN_FILE, record);
}
