// CENTRAL CONFIGURATION FILE
// CODE EDIT FILE: src/config/siteConfig.ts
// ADMIN EDIT PATH: Admin > Contact Information / Theme / SEO
//
// Database-managed published content ALWAYS takes priority over these defaults.
// These fallback values guarantee the website renders cleanly even if the
// database is unavailable or uninitialized.

export const siteConfig = {
  instituteName: 'Klik Computer',
  shortName: 'Klik Computer',
  subtitle: 'Professional Computer Training & Technology Services',
  phone: '9175547890',
  phoneDisplay: '+91 9175547890',
  whatsappNumber: '919175547890',
  whatsappDefaultMessage:
    'Hello Klik Computer, I would like to enquire about computer training courses and repair/sales/service.',
  address:
    'Shop No. 3, Kargil Road, Sharma Wadi, Near Yadav Parking, Nallasopara East, Maharashtra - 401209',
  addressShort:
    'Shop No. 3, Kargil Road, Sharma Wadi, Near Yadav Parking, Nallasopara East - 401209',
  timings: 'Mon - Sat : 8 AM - 10 PM',
  email: 'info@klikcomputer.in',
  googleMapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Shop+No+3+Kargil+Road+Sharma+Wadi+Near+Yadav+Parking+Nallasopara+East+Maharashtra+401209',
  socials: {
    youtube: 'https://www.youtube.com',
    instagram: 'https://www.instagram.com',
    facebook: 'https://www.facebook.com',
    whatsapp: 'https://wa.me/919175547890',
    google:
      'https://www.google.com/maps/search/?api=1&query=Klik+Computer+Nallasopara+East',
  },
  logoUrl: '/images/klik-logo.webp',
  heroImageUrl: '/images/ref-training-lab.webp',
  aboutImageUrl: '/images/about-laptop.webp',
};

export function buildWhatsAppUrl(
  number: string,
  message: string
): string {
  const digits = number.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildTelUrl(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `+91${digits}` : `+${digits}`;
  return `tel:${normalized}`;
}

export function safeExternalUrl(url: string, fallback = '#'): string {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'tel:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}
