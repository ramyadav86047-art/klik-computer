// SECTION START: FOOTER
// COMPONENT: FooterSection
// SECTION ID: site-footer
// ADMIN EDIT PATH: Admin > Footer Editor / Contact Information
// CODE EDIT FILE: components/sections/FooterSection.tsx
// DATA DEPENDENCIES: content.contact, content.footer, content.navigation, content.offer

'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  Globe,
  Lock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  Share2,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  safeExternalUrl,
} from '@/src/config/siteConfig';

interface FooterSectionProps {
  content: SiteContent;
}

export function FooterSection({ content }: FooterSectionProps) {
  const telUrl = buildTelUrl(content.contact.phone);
  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );
  const offerActive = content.offer.enabled && !content.offer.deleted;

  const quickLinks = content.navigation.items
    .filter((i) => i.visible && (i.href !== '#offers' || offerActive))
    .sort((a, b) => a.order - b.order);

  return (
    <footer id="site-footer" className="bg-[#06113c] text-white pb-16 md:pb-0">
      {/* Signature Bottom Navy Contact Strip (matches uploaded reference footer bar) */}
      <div className="bg-gradient-to-r from-[#081548] via-[#0c1f63] to-[#081548] border-y border-white/10">
        <div className="max-w-[1380px] mx-auto px-4 lg:px-6 py-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 flex items-start gap-3">
            <MapPin className="w-6 h-6 text-[#ffd426] shrink-0 mt-0.5" />
            <div className="text-sm text-white/95 leading-snug">
              {content.contact.addressShort}
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center gap-3 lg:border-l lg:border-white/20 lg:pl-6">
            <Phone className="w-6 h-6 text-[#ffd426] shrink-0" />
            <div>
              <a
                href={telUrl}
                className="font-display font-extrabold text-xl tracking-wide text-white hover:text-[#ffd426] transition-colors tabular-nums"
              >
                {content.contact.phone.replace(/\D/g, '').slice(-10)}
              </a>
              <div className="text-xs text-blue-100/80">Call Now</div>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center gap-3 lg:border-l lg:border-white/20 lg:pl-6">
            <Clock className="w-6 h-6 text-[#ffd426] shrink-0" />
            <div className="text-sm">
              <div className="font-bold text-white">Timings:</div>
              <div className="text-blue-100/90">{content.contact.timings}</div>
            </div>
          </div>

          <div className="lg:col-span-2 flex lg:justify-end">
            <a
              href={safeExternalUrl(content.contact.googleMapsUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-[#5b21b6] to-[#7c3aed] hover:brightness-110 text-white font-bold text-sm klik-glow-purple klik-shine transition-transform hover:scale-[1.03] whitespace-nowrap w-full sm:w-auto"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions</span>
              <ArrowRight className="w-4 h-4 hidden sm:inline" />
            </a>
          </div>
        </div>
      </div>

      {/* Clean Secondary Footer */}
      <div className="max-w-[1380px] mx-auto px-4 lg:px-6 py-7 flex flex-col md:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-blue-100/80">
        <div className="text-center md:text-left max-w-md space-y-1">
          <div className="font-display font-bold text-white text-base">
            {content.contact.instituteName}
          </div>
          <p className="text-xs text-blue-100/70 leading-relaxed">
            {content.footer.tagline}
          </p>
        </div>

        {content.footer.showQuickLinks && (
          <nav
            aria-label="Footer Quick Links"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2"
          >
            {quickLinks.map((link) => (
              <Link
                key={link.id}
                href={link.href.startsWith('/') ? link.href : `/${link.href}`}
                className="hover:text-[#ffd426] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex flex-col items-center md:items-end gap-2">
          {content.footer.showSocialLinks && (
            <div className="flex items-center gap-2">
              <a
                href={safeExternalUrl(content.contact.socials.youtube)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-red-600 flex items-center justify-center transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
              </a>
              <a
                href={safeExternalUrl(content.contact.socials.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-blue-600 flex items-center justify-center transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-emerald-500 flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
              <a
                href={safeExternalUrl(content.contact.socials.google)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white hover:text-[#081548] flex items-center justify-center transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
          <div className="flex items-center gap-3 text-xs text-blue-100/65">
            <span>{content.footer.copyrightText}</span>
            {content.footer.showAdminLink && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-blue-200/80 hover:text-[#ffd426] transition-colors whitespace-nowrap"
              >
                <Lock className="w-3 h-3" />
                <span>Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
// SECTION END: FOOTER
