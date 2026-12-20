import type { PromoOfferItem } from './cms-types';

/**
 * Checks whether an offer or banner is currently within its configured date window.
 * Dates are stored as YYYY-MM-DD (local date friendly) or ISO timestamps.
 */
export function isWithinDateWindow(
  enableExpiry: boolean,
  startDate?: string,
  expiryDate?: string,
  nowMs = Date.now()
): boolean {
  if (!enableExpiry) return true;

  if (startDate && startDate.trim()) {
    const start = new Date(
      startDate.length === 10 ? `${startDate}T00:00:00` : startDate
    ).getTime();
    if (!Number.isNaN(start) && nowMs < start) {
      return false;
    }
  }

  if (expiryDate && expiryDate.trim()) {
    const end = new Date(
      expiryDate.length === 10 ? `${expiryDate}T23:59:59` : expiryDate
    ).getTime();
    if (!Number.isNaN(end) && nowMs > end) {
      return false;
    }
  }

  return true;
}

/**
 * Picks the single highest-priority active promo offer for either 'banner' or 'popup'.
 * Lower priority number = higher priority (1 beats 2).
 */
export function pickActivePromoOffer(
  offers: PromoOfferItem[] | undefined,
  slot: 'banner' | 'popup',
  nowMs = Date.now()
): PromoOfferItem | null {
  if (!Array.isArray(offers) || offers.length === 0) return null;

  const eligible = offers
    .filter((offer) => {
      if (!offer.active) return false;
      if (offer.target !== 'both' && offer.target !== slot) return false;
      return isWithinDateWindow(
        offer.enableExpiry,
        offer.startDate,
        offer.expiryDate,
        nowMs
      );
    })
    .sort((a, b) => (a.priority || 99) - (b.priority || 99));

  return eligible[0] || null;
}
