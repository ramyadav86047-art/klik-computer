'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  History,
  Monitor,
  Palette,
  Plus,
  Rocket,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import type { HeroBannerDesign, SiteContent } from '@/lib/cms-types';
import { ICON_OPTIONS } from '@/lib/icon-map';
import { HeroSection } from '@/components/sections/HeroSection';
import { Field, ImageUploadField, inputCls, ToggleRow } from './AdminUiPrimitives';

type SubTab = 'brand' | 'training' | 'repair' | 'trust' | 'design';

interface VersionEntry {
  version: number;
  publishedAt: string;
  summary: string;
}

interface AdminHomepageManagerProps {
  draft: SiteContent;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  onSaveDraft: () => Promise<boolean>;
  onPublishLive: () => Promise<void>;
  onRestoreVersionDraft: (restored: SiteContent) => void;
  saving: boolean;
  publishing: boolean;
}

export function AdminHomepageManager({
  draft,
  mutateDraft,
  onNotify,
  onSaveDraft,
  onPublishLive,
  onRestoreVersionDraft,
  saving,
  publishing,
}: AdminHomepageManagerProps) {
  const [subTab, setSubTab] = useState<SubTab>('training');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [showPreview, setShowPreview] = useState(true);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<VersionEntry[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);

  const banner = draft.heroBanner;

  const loadHistory = async () => {
    setHistoryBusy(true);
    try {
      const res = await fetch('/api/admin/history', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { history: VersionEntry[] };
        setHistoryItems(data.history || []);
      }
    } finally {
      setHistoryBusy(false);
    }
  };

  const handleRestoreVersion = async (version: number) => {
    setHistoryBusy(true);
    try {
      const res = await fetch('/api/admin/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KlikCMS',
        },
        body: JSON.stringify({ version }),
      });
      const data = (await res.json()) as { ok?: boolean; draft?: SiteContent; error?: string };
      if (!res.ok || !data.ok || !data.draft) {
        onNotify(data.error || 'Could not restore version.', 'error');
        return;
      }
      onRestoreVersionDraft(data.draft);
      setHistoryOpen(false);
      onNotify(`Restored version v${version} into draft. Preview and click Publish Changes to push live.`);
    } catch {
      onNotify('Network error while restoring version.', 'error');
    } finally {
      setHistoryBusy(false);
    }
  };

  const moveItem = <T,>(arr: T[], from: number, to: number): T[] => {
    const next = [...arr];
    if (to < 0 || to >= next.length) return next;
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return next;
  };

  const SUB_TABS: Array<{ id: SubTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'brand', label: 'Brand & Header', icon: Sparkles },
    { id: 'training', label: 'Training Section', icon: Monitor },
    { id: 'repair', label: 'Repair, Sales & Service', icon: Wrench },
    { id: 'trust', label: 'Bottom Trust Bar', icon: ShieldCheck },
    { id: 'design', label: 'Design Settings', icon: Palette },
  ];

  return (
    <div className="space-y-5">
      {/* Manager Header & Quick Actions */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#081548]">
            Homepage Design &amp; Content Manager
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Customize desktop hero, mobile cards, services, bottom trust bar, colors, and frame styles with live preview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setHistoryOpen(true);
              void loadHistory();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#081548] cursor-pointer"
          >
            <History className="w-3.5 h-3.5" />
            <span>Restore Version</span>
          </button>
          <Link
            href="/?preview=1"
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#081548]"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </Link>
          <button
            type="button"
            onClick={() => void onSaveDraft()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            onClick={() => void onPublishLive()}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#7c3aed] hover:brightness-110 text-white text-xs font-bold disabled:opacity-60 cursor-pointer"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>{publishing ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {/* Live Desktop / Mobile Previewer */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#081548]">Live Preview</span>
            <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  previewMode === 'desktop'
                    ? 'bg-white text-[#081548] shadow-xs'
                    : 'text-slate-600 hover:text-[#081548]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${
                  previewMode === 'mobile'
                    ? 'bg-white text-[#081548] shadow-xs'
                    : 'text-slate-600 hover:text-[#081548]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile (390px)</span>
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="text-xs font-bold text-[#1d4ed8] hover:underline cursor-pointer"
          >
            {showPreview ? 'Hide Preview' : 'Show Preview'}
          </button>
        </div>

        {showPreview && (
          <div className="p-3 sm:p-4 bg-slate-100/80 flex justify-center overflow-x-auto">
            {previewMode === 'desktop' ? (
              <div className="w-full min-w-[900px] max-w-[1280px] rounded-xl overflow-hidden border border-slate-300 shadow-lg bg-white">
                <HeroSection content={draft} forceViewport="desktop" />
              </div>
            ) : (
              <div className="w-[390px] max-w-full rounded-[28px] overflow-hidden border-[8px] border-slate-900 shadow-2xl bg-white">
                <div className="h-5 bg-slate-900 flex items-center justify-center">
                  <div className="w-16 h-1.5 rounded-full bg-slate-700" />
                </div>
                <HeroSection content={draft} forceViewport="mobile" />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#081548] text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-[#081548]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* BRAND & HEADER SETTINGS */}
      {subTab === 'brand' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Website Brand Name">
              <input
                className={inputCls}
                value={draft.contact.instituteName}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, instituteName: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Brand Tagline">
              <input
                className={inputCls}
                value={draft.contact.subtitle}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, subtitle: e.target.value },
                  }))
                }
              />
            </Field>
          </div>

          <ImageUploadField
            label="Logo Image"
            value={draft.contact.logoUrl}
            onChange={(url) =>
              mutateDraft((d) => ({ ...d, contact: { ...d.contact, logoUrl: url } }))
            }
            onNotify={onNotify}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Header Appearance">
              <select
                className={inputCls}
                value={banner.design.headerStyle}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: {
                        ...d.heroBanner.design,
                        headerStyle: e.target.value as HeroBannerDesign['headerStyle'],
                      },
                    },
                  }))
                }
              >
                <option value="solid-white">Crisp Solid White</option>
                <option value="glass-white">Frosted Glass White</option>
                <option value="elevated-white">Elevated White with Shadow</option>
              </select>
            </Field>
            <Field label="Header CTA Button Label">
              <input
                className={inputCls}
                value={draft.navigation.ctaLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    navigation: { ...d.navigation, ctaLabel: e.target.value },
                  }))
                }
              />
            </Field>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#081548]">Navigation Labels</div>
              <span className="text-[11px] text-slate-500">
                To reorder tabs &amp; page sections together, open <strong>Navigation</strong> in the sidebar.
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {draft.navigation.items
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((nav) => (
                  <div key={nav.id} className="flex items-center gap-2">
                    <input
                      className={inputCls}
                      value={nav.label}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          navigation: {
                            ...d.navigation,
                            items: d.navigation.items.map((n) =>
                              n.id === nav.id ? { ...n, label: e.target.value } : n
                            ),
                          },
                        }))
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((d) => ({
                          ...d,
                          navigation: {
                            ...d.navigation,
                            items: d.navigation.items.map((n) =>
                              n.id === nav.id ? { ...n, visible: !n.visible } : n
                            ),
                          },
                        }))
                      }
                      className={`p-2.5 rounded-xl border shrink-0 cursor-pointer ${
                        nav.visible
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-100 border-slate-200 text-slate-500'
                      }`}
                      aria-label={nav.visible ? `Hide ${nav.label}` : `Show ${nav.label}`}
                    >
                      {nav.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* TRAINING SECTION EDITOR */}
      {subTab === 'training' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <ToggleRow
            label="Show Training Section"
            description="When hidden, the Repair, Sales & Service panel expands automatically without blank gaps."
            checked={banner.training.visible}
            onChange={(v) =>
              mutateDraft((d) => ({
                ...d,
                heroBanner: {
                  ...d.heroBanner,
                  training: { ...d.heroBanner.training, visible: v },
                },
              }))
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Main Heading (White Part)">
              <input
                className={inputCls}
                value={banner.training.brandHighlight}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, brandHighlight: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Main Heading (Highlighted Yellow Part)">
              <input
                className={inputCls}
                value={banner.training.brandRest}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, brandRest: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Subtitle">
              <input
                className={inputCls}
                value={banner.training.subtitle}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, subtitle: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Yellow Highlight Pill Text">
              <input
                className={inputCls}
                value={banner.training.highlightPill}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, highlightPill: e.target.value },
                    },
                  }))
                }
              />
            </Field>
          </div>

          <Field label="Short Description (optional)">
            <textarea
              rows={2}
              className={inputCls}
              value={banner.training.description}
              onChange={(e) =>
                mutateDraft((d) => ({
                  ...d,
                  heroBanner: {
                    ...d.heroBanner,
                    training: { ...d.heroBanner.training, description: e.target.value },
                  },
                }))
              }
            />
          </Field>

          <ImageUploadField
            label="Training Computer Lab Image"
            value={banner.training.imageUrl}
            onChange={(url) =>
              mutateDraft((d) => ({
                ...d,
                heroBanner: {
                  ...d.heroBanner,
                  training: { ...d.heroBanner.training, imageUrl: url },
                },
              }))
            }
            onNotify={onNotify}
          />

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-[#081548]">
                  Training Image Brightness &amp; Overlay Control
                </div>
                <p className="text-[11px] text-slate-600">
                  Image ko bright ya halka (dim) karein — upar Live Preview me turant dikhega.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Bright (Ref)', img: 100, ov: 24 },
                  { label: 'Balanced', img: 90, ov: 45 },
                  { label: 'Soft / Halka', img: 70, ov: 65 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      mutateDraft((d) => ({
                        ...d,
                        heroBanner: {
                          ...d.heroBanner,
                          training: {
                            ...d.heroBanner.training,
                            imageOpacity: preset.img,
                            overlayOpacity: preset.ov,
                          },
                        },
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 hover:bg-blue-100 text-[11px] font-bold text-[#081548] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Image Visibility / Brightness</span>
                  <span className="font-bold text-[#1d4ed8] tabular-nums">
                    {banner.training.imageOpacity ?? 100}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={banner.training.imageOpacity ?? 100}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      heroBanner: {
                        ...d.heroBanner,
                        training: {
                          ...d.heroBanner.training,
                          imageOpacity: Number(e.target.value),
                        },
                      },
                    }))
                  }
                  className="w-full accent-[#1d4ed8] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0% (Hidden)</span>
                  <span>100% (Full Bright)</span>
                </div>
              </label>

              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Blue Overlay / Halka Tint</span>
                  <span className="font-bold text-[#5b21b6] tabular-nums">
                    {banner.training.overlayOpacity ?? 24}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={banner.training.overlayOpacity ?? 24}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      heroBanner: {
                        ...d.heroBanner,
                        training: {
                          ...d.heroBanner.training,
                          overlayOpacity: Number(e.target.value),
                        },
                      },
                    }))
                  }
                  className="w-full accent-[#5b21b6] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0% (Original Clear)</span>
                  <span>100% (Dark Tint)</span>
                </div>
              </label>
            </div>
          </div>

          <Field label="Feature Points (one per line)">
            <textarea
              rows={4}
              className={inputCls}
              value={banner.training.highlights.join('\n')}
              onChange={(e) =>
                mutateDraft((d) => ({
                  ...d,
                  heroBanner: {
                    ...d.heroBanner,
                    training: {
                      ...d.heroBanner.training,
                      highlights: e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    },
                  },
                }))
              }
            />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Join Now Button Text">
              <input
                className={inputCls}
                value={banner.training.primaryCtaLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, primaryCtaLabel: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Join Now Link (leave blank for WhatsApp)"
              hint="Supports #contact, /service, or https://..."
            >
              <input
                className={inputCls}
                value={banner.training.primaryCtaLink}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, primaryCtaLink: e.target.value },
                    },
                  }))
                }
                placeholder="Leave blank to open WhatsApp"
              />
            </Field>
            <Field label="Intro Video Button Text">
              <input
                className={inputCls}
                value={banner.training.secondaryCtaLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, secondaryCtaLabel: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field
              label="Intro Video URL (YouTube Embed)"
              hint="Example: https://www.youtube.com/embed/VIDEO_ID"
            >
              <input
                className={inputCls}
                value={banner.training.introVideoUrl}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      training: { ...d.heroBanner.training, introVideoUrl: e.target.value },
                    },
                  }))
                }
                placeholder="https://www.youtube.com/embed/..."
              />
            </Field>
          </div>
        </div>
      )}

      {/* REPAIR, SALES & SERVICE SECTION EDITOR */}
      {subTab === 'repair' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <ToggleRow
            label="Show Repair, Sales & Service Section"
            description="When hidden, the Training section expands automatically without empty gaps."
            checked={banner.repair.visible}
            onChange={(v) =>
              mutateDraft((d) => ({
                ...d,
                heroBanner: {
                  ...d.heroBanner,
                  repair: { ...d.heroBanner.repair, visible: v },
                },
              }))
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Main Heading (White Part)">
              <input
                className={inputCls}
                value={banner.repair.headingStart}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, headingStart: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Main Heading (Yellow Highlight Part)">
              <input
                className={inputCls}
                value={banner.repair.headingHighlight}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, headingHighlight: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Subtitle Pill">
              <input
                className={inputCls}
                value={banner.repair.subtitle}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, subtitle: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="View Services Button Label">
              <input
                className={inputCls}
                value={banner.repair.ctaLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, ctaLabel: e.target.value },
                    },
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="View Services Button Link">
              <input
                className={inputCls}
                value={banner.repair.ctaLink}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, ctaLink: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="WhatsApp Enquiry Message">
              <input
                className={inputCls}
                value={banner.repair.whatsappMessage}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: { ...d.heroBanner.repair, whatsappMessage: e.target.value },
                    },
                  }))
                }
              />
            </Field>
          </div>

          <ImageUploadField
            label="Hardware Showcase Image (Laptop, PC, Printer, CCTV)"
            value={banner.repair.imageUrl}
            onChange={(url) =>
              mutateDraft((d) => ({
                ...d,
                heroBanner: {
                  ...d.heroBanner,
                  repair: { ...d.heroBanner.repair, imageUrl: url },
                },
              }))
            }
            onNotify={onNotify}
          />

          <div className="rounded-xl border border-blue-200/80 bg-blue-50/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-extrabold text-[#081548]">
                  Repair Image Brightness &amp; Overlay Control
                </div>
                <p className="text-[11px] text-slate-600">
                  Hardware image ko bright ya halka (dim) karein — upar Live Preview me turant dikhega.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Bright (Ref)', img: 100, ov: 20 },
                  { label: 'Balanced', img: 90, ov: 45 },
                  { label: 'Soft / Halka', img: 70, ov: 65 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      mutateDraft((d) => ({
                        ...d,
                        heroBanner: {
                          ...d.heroBanner,
                          repair: {
                            ...d.heroBanner.repair,
                            imageOpacity: preset.img,
                            overlayOpacity: preset.ov,
                          },
                        },
                      }))
                    }
                    className="px-2.5 py-1 rounded-lg bg-white border border-blue-200 hover:bg-blue-100 text-[11px] font-bold text-[#081548] cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Image Visibility / Brightness</span>
                  <span className="font-bold text-[#1d4ed8] tabular-nums">
                    {banner.repair.imageOpacity ?? 100}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={banner.repair.imageOpacity ?? 100}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      heroBanner: {
                        ...d.heroBanner,
                        repair: {
                          ...d.heroBanner.repair,
                          imageOpacity: Number(e.target.value),
                        },
                      },
                    }))
                  }
                  className="w-full accent-[#1d4ed8] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0% (Hidden)</span>
                  <span>100% (Full Bright)</span>
                </div>
              </label>

              <label className="block space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Blue Overlay / Halka Tint</span>
                  <span className="font-bold text-[#5b21b6] tabular-nums">
                    {banner.repair.overlayOpacity ?? 20}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={banner.repair.overlayOpacity ?? 20}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      heroBanner: {
                        ...d.heroBanner,
                        repair: {
                          ...d.heroBanner.repair,
                          overlayOpacity: Number(e.target.value),
                        },
                      },
                    }))
                  }
                  className="w-full accent-[#5b21b6] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0% (Original Clear)</span>
                  <span>100% (Dark Tint)</span>
                </div>
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#081548]">
                Hero Service List ({banner.repair.items.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      repair: {
                        ...d.heroBanner.repair,
                        items: [
                          ...d.heroBanner.repair.items,
                          {
                            id: `hs-${Date.now()}`,
                            name: 'New IT Service',
                            description: 'Service details',
                            iconKey: 'Wrench',
                            visible: true,
                            order: d.heroBanner.repair.items.length + 1,
                          },
                        ],
                      },
                    },
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Service</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {banner.repair.items
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((item, idx, arr) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        className={`${inputCls} flex-1 min-w-[160px]`}
                        value={item.name}
                        placeholder="Service name"
                        onChange={(e) =>
                          mutateDraft((d) => ({
                            ...d,
                            heroBanner: {
                              ...d.heroBanner,
                              repair: {
                                ...d.heroBanner.repair,
                                items: d.heroBanner.repair.items.map((x) =>
                                  x.id === item.id ? { ...x, name: e.target.value } : x
                                ),
                              },
                            },
                          }))
                        }
                      />
                      <select
                        className={`${inputCls} w-auto`}
                        value={item.iconKey}
                        onChange={(e) =>
                          mutateDraft((d) => ({
                            ...d,
                            heroBanner: {
                              ...d.heroBanner,
                              repair: {
                                ...d.heroBanner.repair,
                                items: d.heroBanner.repair.items.map((x) =>
                                  x.id === item.id ? { ...x, iconKey: e.target.value } : x
                                ),
                              },
                            },
                          }))
                        }
                      >
                        {ICON_OPTIONS.map((k) => (
                          <option key={k} value={k}>
                            {k}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          mutateDraft((d) => {
                            const sorted = [...d.heroBanner.repair.items].sort((a, b) => a.order - b.order);
                            const reordered = moveItem(sorted, idx, idx - 1).map((x, i) => ({
                              ...x,
                              order: i + 1,
                            }));
                            return {
                              ...d,
                              heroBanner: {
                                ...d.heroBanner,
                                repair: { ...d.heroBanner.repair, items: reordered },
                              },
                            };
                          })
                        }
                        className="p-2 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === arr.length - 1}
                        onClick={() =>
                          mutateDraft((d) => {
                            const sorted = [...d.heroBanner.repair.items].sort((a, b) => a.order - b.order);
                            const reordered = moveItem(sorted, idx, idx + 1).map((x, i) => ({
                              ...x,
                              order: i + 1,
                            }));
                            return {
                              ...d,
                              heroBanner: {
                                ...d.heroBanner,
                                repair: { ...d.heroBanner.repair, items: reordered },
                              },
                            };
                          })
                        }
                        className="p-2 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((d) => ({
                            ...d,
                            heroBanner: {
                              ...d.heroBanner,
                              repair: {
                                ...d.heroBanner.repair,
                                items: d.heroBanner.repair.items.map((x) =>
                                  x.id === item.id ? { ...x, visible: !x.visible } : x
                                ),
                              },
                            },
                          }))
                        }
                        className={`p-2 rounded-lg border cursor-pointer ${
                          item.visible
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-200 border-slate-300 text-slate-600'
                        }`}
                        aria-label={item.visible ? 'Hide service' : 'Show service'}
                      >
                        {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((d) => ({
                            ...d,
                            heroBanner: {
                              ...d.heroBanner,
                              repair: {
                                ...d.heroBanner.repair,
                                items: d.heroBanner.repair.items.filter((x) => x.id !== item.id),
                              },
                            },
                          }))
                        }
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete service"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      className={inputCls}
                      value={item.description}
                      placeholder="Short service description"
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          heroBanner: {
                            ...d.heroBanner,
                            repair: {
                              ...d.heroBanner.repair,
                              items: d.heroBanner.repair.items.map((x) =>
                                x.id === item.id ? { ...x, description: e.target.value } : x
                              ),
                            },
                          },
                        }))
                      }
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM TRUST & CONTACT BAR EDITOR */}
      {subTab === 'trust' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <ToggleRow
            label="Show Bottom Trust & Contact Bar"
            checked={banner.trustBar.visible}
            onChange={(v) =>
              mutateDraft((d) => ({
                ...d,
                heroBanner: {
                  ...d.heroBanner,
                  trustBar: { ...d.heroBanner.trustBar, visible: v },
                },
              }))
            }
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="WhatsApp Number">
              <input
                className={inputCls}
                value={draft.contact.whatsappNumber}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, whatsappNumber: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="Phone Number">
              <input
                className={inputCls}
                value={draft.contact.phone}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    contact: { ...d.contact, phone: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="WhatsApp Button Label">
              <input
                className={inputCls}
                value={banner.trustBar.whatsappLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      trustBar: { ...d.heroBanner.trustBar, whatsappLabel: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Call Button Label">
              <input
                className={inputCls}
                value={banner.trustBar.callLabel}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      trustBar: { ...d.heroBanner.trustBar, callLabel: e.target.value },
                    },
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ToggleRow
              label="Show WhatsApp Button"
              checked={banner.trustBar.showWhatsapp}
              onChange={(v) =>
                mutateDraft((d) => ({
                  ...d,
                  heroBanner: {
                    ...d.heroBanner,
                    trustBar: { ...d.heroBanner.trustBar, showWhatsapp: v },
                  },
                }))
              }
            />
            <ToggleRow
              label="Show Call Now Button"
              checked={banner.trustBar.showCall}
              onChange={(v) =>
                mutateDraft((d) => ({
                  ...d,
                  heroBanner: {
                    ...d.heroBanner,
                    trustBar: { ...d.heroBanner.trustBar, showCall: v },
                  },
                }))
              }
            />
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-2.5">
            <div className="text-sm font-bold text-[#081548]">Trust Highlight Items</div>
            {banner.trustBar.items
              .slice()
              .sort((a, b) => a.order - b.order)
              .map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center p-3 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <input
                    className={`${inputCls} md:col-span-4`}
                    value={item.title}
                    placeholder="Heading"
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        heroBanner: {
                          ...d.heroBanner,
                          trustBar: {
                            ...d.heroBanner.trustBar,
                            items: d.heroBanner.trustBar.items.map((x) =>
                              x.id === item.id ? { ...x, title: e.target.value } : x
                            ),
                          },
                        },
                      }))
                    }
                  />
                  <input
                    className={`${inputCls} md:col-span-4`}
                    value={item.description}
                    placeholder="Description"
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        heroBanner: {
                          ...d.heroBanner,
                          trustBar: {
                            ...d.heroBanner.trustBar,
                            items: d.heroBanner.trustBar.items.map((x) =>
                              x.id === item.id ? { ...x, description: e.target.value } : x
                            ),
                          },
                        },
                      }))
                    }
                  />
                  <select
                    className={`${inputCls} md:col-span-3`}
                    value={item.iconKey}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        heroBanner: {
                          ...d.heroBanner,
                          trustBar: {
                            ...d.heroBanner.trustBar,
                            items: d.heroBanner.trustBar.items.map((x) =>
                              x.id === item.id ? { ...x, iconKey: e.target.value } : x
                            ),
                          },
                        },
                      }))
                    }
                  >
                    {ICON_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                  <div className="flex justify-end md:col-span-1">
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((d) => ({
                          ...d,
                          heroBanner: {
                            ...d.heroBanner,
                            trustBar: {
                              ...d.heroBanner.trustBar,
                              items: d.heroBanner.trustBar.items.map((x) =>
                                x.id === item.id ? { ...x, visible: !x.visible } : x
                              ),
                            },
                          },
                        }))
                      }
                      className={`p-2 rounded-lg border cursor-pointer ${
                        item.visible
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-200 border-slate-300 text-slate-600'
                      }`}
                    >
                      {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* DESIGN SETTINGS */}
      {subTab === 'design' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Field label="Text Colour">
              <input
                type="color"
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                value={banner.design.textColor}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: { ...d.heroBanner.design, textColor: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Highlight / Gold">
              <input
                type="color"
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                value={banner.design.accentColor}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: { ...d.heroBanner.design, accentColor: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Background Start">
              <input
                type="color"
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                value={banner.design.bgColorStart}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: { ...d.heroBanner.design, bgColorStart: e.target.value },
                    },
                  }))
                }
              />
            </Field>
            <Field label="Border Glow Colour">
              <input
                type="color"
                className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                value={banner.design.borderColor}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: { ...d.heroBanner.design, borderColor: e.target.value },
                    },
                  }))
                }
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Field label="Gradient Preset">
              <select
                className={inputCls}
                value={banner.design.gradientPreset}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: {
                        ...d.heroBanner.design,
                        gradientPreset: e.target.value as HeroBannerDesign['gradientPreset'],
                      },
                    },
                  }))
                }
              >
                <option value="cyber-blue">Cyber Neon Blue (Reference)</option>
                <option value="navy-purple">Navy &amp; Purple Glow</option>
                <option value="electric-cyan">Electric Cyan</option>
                <option value="deep-indigo">Deep Indigo</option>
              </select>
            </Field>
            <Field label="Frame Style">
              <select
                className={inputCls}
                value={banner.design.frameStyle}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: {
                        ...d.heroBanner.design,
                        frameStyle: e.target.value as HeroBannerDesign['frameStyle'],
                      },
                    },
                  }))
                }
              >
                <option value="neon-glow">Neon Glowing Frame</option>
                <option value="sharp-border">Sharp Solid Border</option>
                <option value="clean-flat">Clean Minimal Frame</option>
              </select>
            </Field>
            <Field label="Font Size Scale">
              <select
                className={inputCls}
                value={banner.design.fontSizeScale}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: {
                        ...d.heroBanner.design,
                        fontSizeScale: e.target.value as HeroBannerDesign['fontSizeScale'],
                      },
                    },
                  }))
                }
              >
                <option value="compact">Compact</option>
                <option value="normal">Normal (Reference)</option>
                <option value="large">Large</option>
              </select>
            </Field>
            <Field label="Text Alignment">
              <select
                className={inputCls}
                value={banner.design.textAlign}
                onChange={(e) =>
                  mutateDraft((d) => ({
                    ...d,
                    heroBanner: {
                      ...d.heroBanner,
                      design: {
                        ...d.heroBanner.design,
                        textAlign: e.target.value as HeroBannerDesign['textAlign'],
                      },
                    },
                  }))
                }
              >
                <option value="left">Left Aligned (Reference)</option>
                <option value="center">Center Aligned</option>
              </select>
            </Field>
          </div>

          <Field label="Section Spacing">
            <select
              className={`${inputCls} max-w-xs`}
              value={banner.design.sectionSpacing}
              onChange={(e) =>
                mutateDraft((d) => ({
                  ...d,
                  heroBanner: {
                    ...d.heroBanner,
                    design: {
                      ...d.heroBanner.design,
                      sectionSpacing: e.target.value as HeroBannerDesign['sectionSpacing'],
                    },
                  },
                }))
              }
            >
              <option value="compact">Compact</option>
              <option value="normal">Normal (Balanced)</option>
              <option value="spacious">Spacious</option>
            </select>
          </Field>
        </div>
      )}

      {/* Restore Previous Version Modal */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#081548]">
                Restore Previous Published Version
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Restoring loads an older snapshot into your Draft first so you can inspect it before clicking Publish Changes.
            </p>
            {historyBusy ? (
              <div className="py-6 text-center text-sm text-slate-500">Loading history...</div>
            ) : historyItems.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                No previous published versions yet. Each time you publish, the previous version is saved automatically here.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {historyItems.map((h) => (
                  <div
                    key={`${h.version}-${h.publishedAt}`}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <div>
                      <div className="font-bold text-sm text-[#081548]">Version {h.version}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {new Date(h.publishedAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleRestoreVersion(h.version)}
                      className="px-3.5 py-1.5 rounded-lg bg-[#081548] hover:bg-[#11329e] text-white text-xs font-bold cursor-pointer"
                    >
                      Restore to Draft
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
