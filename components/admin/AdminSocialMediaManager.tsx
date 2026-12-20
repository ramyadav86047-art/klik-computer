'use client';

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { SiteContent, SocialLinkItem, SocialPlatformKey } from '@/lib/cms-types';
import {
  SOCIAL_PLATFORM_OPTIONS,
  SocialPlatformBadge,
} from '@/components/ui/SocialMediaLinks';
import { Field, ImageUploadField, inputCls } from './AdminUiPrimitives';

interface AdminSocialMediaManagerProps {
  draft: SiteContent;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

function getSortedLinks(draft: SiteContent): SocialLinkItem[] {
  const list = Array.isArray(draft.contact.socialLinks) ? draft.contact.socialLinks : [];
  return [...list]
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .map((item, idx) => ({ ...item, order: idx + 1 }));
}

function syncLegacySocials(draft: SiteContent, nextLinks: SocialLinkItem[]) {
  const findUrl = (platform: SocialPlatformKey) =>
    nextLinks.find((l) => l.platform === platform)?.url;

  return {
    ...draft.contact.socials,
    youtube: findUrl('youtube') ?? draft.contact.socials.youtube,
    instagram: findUrl('instagram') ?? draft.contact.socials.instagram,
    facebook: findUrl('facebook') ?? draft.contact.socials.facebook,
    whatsapp: findUrl('whatsapp') ?? draft.contact.socials.whatsapp,
    google: findUrl('google_maps') ?? draft.contact.socials.google,
  };
}

function createSocialLinkId(platform: SocialPlatformKey): string {
  return `soc-${platform}-${Date.now()}`;
}

export function AdminSocialMediaManager({
  draft,
  mutateDraft,
  onNotify,
}: AdminSocialMediaManagerProps) {
  const links = getSortedLinks(draft);

  const updateLinks = (updater: (current: SocialLinkItem[]) => SocialLinkItem[]) => {
    mutateDraft((d) => {
      const current = getSortedLinks(d);
      const nextLinks = updater(current).map((item, idx) => ({ ...item, order: idx + 1 }));
      return {
        ...d,
        contact: {
          ...d.contact,
          socialLinks: nextLinks,
          socials: syncLegacySocials(d, nextLinks),
        },
      };
    });
  };

  const handleAddPlatform = (platform: SocialPlatformKey) => {
    const preset =
      SOCIAL_PLATFORM_OPTIONS.find((p) => p.key === platform) ||
      SOCIAL_PLATFORM_OPTIONS[SOCIAL_PLATFORM_OPTIONS.length - 1];

    const defaultUrl =
      platform === 'google_maps'
        ? draft.contact.googleMapsUrl || preset.defaultUrl
        : platform === 'whatsapp'
        ? `https://wa.me/${draft.contact.whatsappNumber.replace(/\D/g, '')}`
        : preset.defaultUrl;

    const created: SocialLinkItem = {
      id: createSocialLinkId(platform),
      platform,
      label: preset.label,
      url: defaultUrl,
      logoUrl: '',
      bgColor: '',
      visible: true,
      order: links.length + 1,
    };

    updateLinks((cur) => [...cur, created]);
    onNotify(`Added ${preset.label}. Update the URL or upload a custom logo, then save & publish.`);
  };

  const handleMove = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= links.length) return;
    updateLinks((cur) => {
      const next = [...cur];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h3 className="font-display font-extrabold text-lg text-[#081548]">
            Social Media &amp; Follow Us Logos
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Edit links, reorder icons, add new platforms, or upload your own custom logo for the{' '}
            <strong className="text-[#081548]">Header</strong>,{' '}
            <strong className="text-[#081548]">Mobile Menu</strong>, and{' '}
            <strong className="text-[#081548]">Footer</strong> Follow Us bars.
          </p>
        </div>
      </div>

      {/* Live Preview Bar */}
      <div className="rounded-xl bg-[#07123d] px-4 py-3 flex flex-wrap items-center justify-between gap-3 border border-blue-950/30">
        <span className="text-xs font-semibold text-blue-100/80">
          Live Preview (Header &amp; Footer Follow Us Bar):
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-white/80 mr-1">Follow Us:</span>
          {links.filter((l) => l.visible).length === 0 ? (
            <span className="text-xs text-amber-300">No visible social links</span>
          ) : (
            links
              .filter((l) => l.visible)
              .map((item) => (
                <div
                  key={item.id}
                  title={item.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <SocialPlatformBadge
                    platform={item.platform}
                    label={item.label}
                    logoUrl={item.logoUrl}
                    bgColor={item.bgColor}
                    size="sm"
                  />
                </div>
              ))
          )}
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="space-y-2">
        <div className="text-xs font-bold text-[#081548]">
          Add Social Media Platform
        </div>
        <div className="flex flex-wrap gap-2">
          {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleAddPlatform(opt.key)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-semibold text-[#081548] transition-colors cursor-pointer"
            >
              <SocialPlatformBadge platform={opt.key} label={opt.label} size="xs" />
              <span>{opt.label}</span>
              <Plus className="w-3 h-3 text-[#1d4ed8]" />
            </button>
          ))}
        </div>
      </div>

      {/* Editable Social Links List */}
      <div className="space-y-4">
        {links.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No social media links yet. Click any button above to add YouTube, Instagram, Google Maps, or a custom logo.
          </div>
        )}

        {links.map((item, idx) => (
          <div
            key={item.id}
            className={`rounded-2xl border p-4 space-y-4 transition-colors ${
              item.visible
                ? 'border-slate-200 bg-slate-50/70'
                : 'border-slate-200 bg-slate-100/80 opacity-80'
            }`}
          >
            {/* Row Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <SocialPlatformBadge
                  platform={item.platform}
                  label={item.label}
                  logoUrl={item.logoUrl}
                  bgColor={item.bgColor}
                  size="md"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-[#081548] truncate">
                    {idx + 1}. {item.label || 'Untitled Link'}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 truncate max-w-[260px] sm:max-w-md">
                    {item.url || 'No URL set'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  title="Move Up"
                  aria-label={`Move ${item.label} up`}
                  className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === links.length - 1}
                  title="Move Down"
                  aria-label={`Move ${item.label} down`}
                  className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateLinks((cur) =>
                      cur.map((l) => (l.id === item.id ? { ...l, visible: !l.visible } : l))
                    )
                  }
                  className={`p-2 rounded-lg border cursor-pointer ${
                    item.visible
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-slate-200 border-slate-300 text-slate-600'
                  }`}
                  title={item.visible ? 'Hide icon' : 'Show icon'}
                  aria-label={item.visible ? `Hide ${item.label}` : `Show ${item.label}`}
                >
                  {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    updateLinks((cur) => cur.filter((l) => l.id !== item.id));
                    onNotify(`Removed ${item.label}. Click Save Draft / Publish Live to update the site.`);
                  }}
                  title="Delete social link"
                  aria-label={`Delete ${item.label}`}
                  className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-600 hover:bg-red-100 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <Field label="Label / Name">
                  <input
                    className={inputCls}
                    value={item.label}
                    onChange={(e) =>
                      updateLinks((cur) =>
                        cur.map((l) => (l.id === item.id ? { ...l, label: e.target.value } : l))
                      )
                    }
                  />
                </Field>
              </div>

              <div className="md:col-span-3">
                <Field label="Built-in Logo Preset">
                  <select
                    className={inputCls}
                    value={item.platform}
                    onChange={(e) => {
                      const nextPlatform = e.target.value as SocialPlatformKey;
                      updateLinks((cur) =>
                        cur.map((l) =>
                          l.id === item.id ? { ...l, platform: nextPlatform } : l
                        )
                      );
                    }}
                  >
                    {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div className="md:col-span-4">
                <Field label="Profile / Map URL">
                  <input
                    className={`${inputCls} font-mono text-xs`}
                    value={item.url}
                    placeholder="https://..."
                    onChange={(e) =>
                      updateLinks((cur) =>
                        cur.map((l) => (l.id === item.id ? { ...l, url: e.target.value } : l))
                      )
                    }
                  />
                </Field>
              </div>

              <div className="md:col-span-2">
                <Field label="Circle Color">
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      aria-label={`Background color for ${item.label}`}
                      value={item.bgColor || '#081548'}
                      onChange={(e) =>
                        updateLinks((cur) =>
                          cur.map((l) =>
                            l.id === item.id ? { ...l, bgColor: e.target.value } : l
                          )
                        )
                      }
                      className="w-10 h-10 rounded-lg border border-slate-300 cursor-pointer bg-white p-0.5 shrink-0"
                    />
                    {item.bgColor && (
                      <button
                        type="button"
                        onClick={() =>
                          updateLinks((cur) =>
                            cur.map((l) => (l.id === item.id ? { ...l, bgColor: '' } : l))
                          )
                        }
                        title="Reset to default brand color"
                        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </Field>
              </div>
            </div>

            {/* Custom Logo Upload */}
            <div className="pt-2 border-t border-slate-200/70 flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <ImageUploadField
                  label="Custom Logo Image (Optional — overrides built-in icon)"
                  value={item.logoUrl || ''}
                  onChange={(url) =>
                    updateLinks((cur) =>
                      cur.map((l) => (l.id === item.id ? { ...l, logoUrl: url } : l))
                    )
                  }
                  onNotify={onNotify}
                />
              </div>
              {item.logoUrl && (
                <button
                  type="button"
                  onClick={() =>
                    updateLinks((cur) =>
                      cur.map((l) => (l.id === item.id ? { ...l, logoUrl: '' } : l))
                    )
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap cursor-pointer shrink-0"
                >
                  Use Built-in Logo
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
