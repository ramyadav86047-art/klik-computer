import type { NavItem, SiteContent } from './cms-types';

/**
 * Canonical homepage section keys controlled by the Admin Navigation Manager.
 * These keys never change even when the display order changes.
 */
export type PageSectionKey =
  | 'home'
  | 'courses'
  | 'service'
  | 'about'
  | 'gallery'
  | 'offers'
  | 'contact';

export const DEFAULT_SECTION_ORDER: PageSectionKey[] = [
  'home',
  'courses',
  'service',
  'about',
  'gallery',
  'offers',
  'contact',
];

export const SECTION_METADATA: Record<
  PageSectionKey,
  { label: string; canonicalId: string; legacyIds: string[]; defaultHref: string }
> = {
  home: {
    label: 'Home',
    canonicalId: 'home',
    legacyIds: ['home-hero'],
    defaultHref: '#home-hero',
  },
  courses: {
    label: 'Courses',
    canonicalId: 'courses',
    legacyIds: [],
    defaultHref: '#courses',
  },
  service: {
    label: 'Service',
    canonicalId: 'service',
    legacyIds: ['home-services'],
    defaultHref: '#service',
  },
  about: {
    label: 'About Us',
    canonicalId: 'about',
    legacyIds: [],
    defaultHref: '#about',
  },
  gallery: {
    label: 'Gallery',
    canonicalId: 'gallery',
    legacyIds: [],
    defaultHref: '#gallery',
  },
  offers: {
    label: 'Offers',
    canonicalId: 'offers',
    legacyIds: ['offer'],
    defaultHref: '#offers',
  },
  contact: {
    label: 'Contact Us',
    canonicalId: 'contact',
    legacyIds: [],
    defaultHref: '#contact',
  },
};

/**
 * Normalize raw href/id text into a comparable token (e.g. "/#home-hero" -> "home-hero").
 */
function normalizeTargetToken(value?: string): string {
  if (!value) return '';
  return value
    .trim()
    .toLowerCase()
    .replace(/^\/?#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '');
}

/**
 * Map a navigation item to its canonical homepage section key.
 * Returns null for custom external/unrelated links.
 */
export function getNavSectionKey(item: Pick<NavItem, 'id' | 'href'>): PageSectionKey | null {
  const idToken = item.id.trim().toLowerCase();
  const hrefToken = normalizeTargetToken(item.href);

  // Match by stable nav ID first
  if (idToken === 'nav-home') return 'home';
  if (idToken === 'nav-courses') return 'courses';
  if (idToken === 'nav-service' || idToken === 'nav-services') return 'service';
  if (idToken === 'nav-about') return 'about';
  if (idToken === 'nav-gallery') return 'gallery';
  if (idToken === 'nav-offers' || idToken === 'nav-offer') return 'offers';
  if (idToken === 'nav-contact') return 'contact';

  // Fallback match by href target
  if (hrefToken === 'home' || hrefToken === 'home-hero' || hrefToken === '') {
    return 'home';
  }
  if (hrefToken === 'courses') return 'courses';
  if (hrefToken === 'service' || hrefToken === 'services' || hrefToken === 'home-services') {
    return 'service';
  }
  if (hrefToken === 'about' || hrefToken === 'about-us') return 'about';
  if (hrefToken === 'gallery') return 'gallery';
  if (hrefToken === 'offers' || hrefToken === 'offer') return 'offers';
  if (hrefToken === 'contact' || hrefToken === 'contact-us') return 'contact';

  return null;
}

/**
 * Returns true if the corresponding section content is currently enabled/visible.
 */
export function isPageSectionVisible(key: PageSectionKey, content: SiteContent): boolean {
  switch (key) {
    case 'home':
      return content.hero.visible !== false;
    case 'courses':
      return Boolean(content.coursesSection.visible);
    case 'service':
      return Boolean(content.services?.homeSectionVisible);
    case 'about':
      return Boolean(content.about.visible);
    case 'gallery':
      return Boolean(content.gallerySection.visible || content.testimonialsSection.visible);
    case 'offers':
      return Boolean(content.offer.enabled && !content.offer.deleted);
    case 'contact':
      return true;
    default:
      return true;
  }
}

/**
 * Sort navigation items stably by numeric `order`, always returning a fresh array.
 */
export function normalizeAndSortNavItems(items: NavItem[]): NavItem[] {
  return items
    .map((item, idx) => ({ item, idx }))
    .sort((a, b) => {
      const orderA = Number.isFinite(a.item.order) ? a.item.order : a.idx + 1;
      const orderB = Number.isFinite(b.item.order) ? b.item.order : b.idx + 1;
      if (orderA !== orderB) return orderA - orderB;
      return a.idx - b.idx;
    })
    .map(({ item }, i) => ({
      ...item,
      order: i + 1,
    }));
}

/**
 * Central selector for Desktop, Tablet, Mobile, and Footer navigation links.
 */
export function getOrderedNavItems(
  content: SiteContent,
  options?: { includeHidden?: boolean; respectSectionVisibility?: boolean }
): NavItem[] {
  const includeHidden = options?.includeHidden ?? false;
  const respectSectionVisibility = options?.respectSectionVisibility ?? true;

  const sorted = normalizeAndSortNavItems(content.navigation?.items || []);
  if (includeHidden) return sorted;

  return sorted.filter((item) => {
    if (!item.visible) return false;
    if (!respectSectionVisibility) return true;
    const key = getNavSectionKey(item);
    if (!key) return true;
    // Keep /service accessible if explicitly linked as a separate page even when home showroom is hidden
    if (key === 'service' && item.href === '/service') return true;
    if (key === 'gallery' && !content.gallerySection.visible) return false;
    return isPageSectionVisible(key, content);
  });
}

/**
 * Central selector for the actual public homepage section rendering order.
 * Derived directly from `content.navigation.items` so header and page content
 * ALWAYS share the exact same order, with zero duplicates or dropped sections.
 */
export function getOrderedPageSections(content: SiteContent): PageSectionKey[] {
  const sortedNav = normalizeAndSortNavItems(content.navigation?.items || []);
  const ordered: PageSectionKey[] = [];
  const seen = new Set<PageSectionKey>();

  for (const item of sortedNav) {
    const key = getNavSectionKey(item);
    if (key && !seen.has(key)) {
      seen.add(key);
      ordered.push(key);
    }
  }

  // Ensure no canonical section is ever lost if missing from saved navigation
  for (const fallbackKey of DEFAULT_SECTION_ORDER) {
    if (!seen.has(fallbackKey)) {
      seen.add(fallbackKey);
      ordered.push(fallbackKey);
    }
  }

  return ordered;
}

/**
 * Resolve the DOM element for a section key or href token (handles canonical & legacy IDs).
 */
export function findSectionElement(target: string | PageSectionKey): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const clean = normalizeTargetToken(target);
  if (!clean) return null;

  const direct = document.getElementById(clean);
  if (direct) return direct;

  // Resolve canonical key aliases
  const keyFromMap = getNavSectionKey({ id: '', href: clean });
  if (keyFromMap) {
    const meta = SECTION_METADATA[keyFromMap];
    const canonicalEl = document.getElementById(meta.canonicalId);
    if (canonicalEl) return canonicalEl;
    for (const legacy of meta.legacyIds) {
      const legacyEl = document.getElementById(legacy);
      if (legacyEl) return legacyEl;
    }
  }

  return null;
}

/**
 * Compute sequential `order` values for a reordered navigation list.
 */
export function reindexNavItems(items: NavItem[]): NavItem[] {
  return items.map((item, idx) => ({
    ...item,
    order: idx + 1,
  }));
}
