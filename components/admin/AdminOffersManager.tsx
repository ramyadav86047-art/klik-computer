'use client';

import { useState } from 'react';
import {
  Eye,
  EyeOff,
  History,
  Layers,
  Megaphone,
  Monitor,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  AdmissionPopupConfig,
  MovingOfferBannerConfig,
  PromoOfferItem,
  SiteContent,
} from '@/lib/cms-types';
import { MovingOfferBanner } from '@/components/sections/MovingOfferBanner';
import { AdmissionOfferPopup } from '@/components/sections/AdmissionOfferPopup';
import { Field, ImageUploadField, inputCls, ToggleRow } from './AdminUiPrimitives';

type OffersSubTab = 'banner' | 'popup' | 'offers';
type PopupEditorGroup = 'content' | 'design' | 'behaviour';

interface VersionEntry {
  version: number;
  publishedAt: string;
  summary: string;
}

interface AdminOffersManagerProps {
  draft: SiteContent;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  onSaveDraft: () => Promise<boolean>;
  onPublishLive: () => Promise<void>;
  onRestoreVersionDraft: (restored: SiteContent) => void;
  saving: boolean;
  publishing: boolean;
  initialSubTab?: OffersSubTab;
}

export function AdminOffersManager({
  draft,
  mutateDraft,
  onNotify,
  onSaveDraft,
  onPublishLive,
  onRestoreVersionDraft,
  saving,
  publishing,
  initialSubTab = 'banner',
}: AdminOffersManagerProps) {
  const [subTab, setSubTab] = useState<OffersSubTab>(initialSubTab);
  const [popupGroup, setPopupGroup] = useState<PopupEditorGroup>('content');
  const [popupPreviewMode, setPopupPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState<VersionEntry[]>([]);
  const [historyBusy, setHistoryBusy] = useState(false);
  const [editingOffer, setEditingOffer] = useState<PromoOfferItem | null>(null);

  const banner = draft.offerBanner;
  const popup = draft.admissionPopup;
  const promos = draft.promoOffers || [];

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
      onNotify(`Restored design v${version} to draft. Preview and publish to push live.`);
    } catch {
      onNotify('Network error while restoring version.', 'error');
    } finally {
      setHistoryBusy(false);
    }
  };

  const updateBanner = (patch: Partial<MovingOfferBannerConfig>) => {
    mutateDraft((d) => ({ ...d, offerBanner: { ...d.offerBanner, ...patch } }));
  };

  const updatePopup = (patch: Partial<AdmissionPopupConfig>) => {
    mutateDraft((d) => ({ ...d, admissionPopup: { ...d.admissionPopup, ...patch } }));
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-bold text-lg text-[#081548]">
            {subTab === 'banner'
              ? 'Offer Banner Manager'
              : subTab === 'popup'
              ? 'Admission Popup Manager'
              : 'Multiple Offers Manager'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All published changes sync securely from the backend database for every website visitor.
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
            <span>Restore Previous</span>
          </button>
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
            <span>
              {publishing
                ? 'Publishing...'
                : subTab === 'popup'
                ? 'Publish Popup'
                : 'Publish Live'}
            </span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-xl border border-slate-200">
        {[
          { id: 'banner' as const, label: 'Moving Offer Banner', icon: Megaphone },
          { id: 'popup' as const, label: 'Admission Popup', icon: Sparkles },
          { id: 'offers' as const, label: `All Offers (${promos.length})`, icon: Layers },
        ].map((t) => {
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

      {/* ============ TAB 1: MOVING OFFER BANNER MANAGER ============ */}
      {subTab === 'banner' && (
        <div className="space-y-4">
          {/* Live Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-[#081548]">
              <span>Live Moving Banner Preview</span>
              <span className={banner.enabled ? 'text-emerald-700' : 'text-slate-500'}>
                {banner.enabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <div className="p-3 bg-slate-100">
              {banner.enabled ? (
                <div className="rounded-lg overflow-hidden shadow">
                  <MovingOfferBanner content={draft} ignoreSchedule={true} />
                </div>
              ) : (
                <div className="text-center py-4 text-xs text-slate-500">
                  Banner is currently turned OFF. Toggle ON below to preview and publish.
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <ToggleRow
              label="Enable Moving Offer Banner"
              description="Displays the smooth scrolling offer ticker right below the navigation header."
              checked={banner.enabled}
              onChange={(v) => updateBanner({ enabled: v })}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Offer Heading">
                <input
                  className={inputCls}
                  value={banner.heading}
                  onChange={(e) => updateBanner({ heading: e.target.value })}
                />
              </Field>
              <Field label="Emoji / Prefix Icon">
                <input
                  className={inputCls}
                  value={banner.emoji}
                  onChange={(e) => updateBanner({ emoji: e.target.value })}
                  placeholder="🎉"
                />
              </Field>
            </div>

            <Field label="Offer Description">
              <input
                className={inputCls}
                value={banner.description}
                onChange={(e) => updateBanner({ description: e.target.value })}
              />
            </Field>

            <ImageUploadField
              label="Optional Offer Image or Mini Logo"
              value={banner.imageUrl}
              onChange={(url) => updateBanner({ imageUrl: url })}
              onNotify={onNotify}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <Field label="Background Start">
                <input
                  type="color"
                  className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                  value={banner.bgColorStart}
                  onChange={(e) => updateBanner({ bgColorStart: e.target.value, gradientPreset: 'custom' })}
                />
              </Field>
              <Field label="Background End">
                <input
                  type="color"
                  className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                  value={banner.bgColorEnd}
                  onChange={(e) => updateBanner({ bgColorEnd: e.target.value, gradientPreset: 'custom' })}
                />
              </Field>
              <Field label="Text Color">
                <input
                  type="color"
                  className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                  value={banner.textColor}
                  onChange={(e) => updateBanner({ textColor: e.target.value })}
                />
              </Field>
              <Field label="Border / Accent">
                <input
                  type="color"
                  className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                  value={banner.borderColor}
                  onChange={(e) => updateBanner({ borderColor: e.target.value, accentColor: e.target.value })}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Field label="Gradient Preset">
                <select
                  className={inputCls}
                  value={banner.gradientPreset}
                  onChange={(e) =>
                    updateBanner({
                      gradientPreset: e.target.value as MovingOfferBannerConfig['gradientPreset'],
                    })
                  }
                >
                  <option value="royal-purple-gold">Royal Blue, Purple &amp; Gold</option>
                  <option value="cyber-blue">Cyber Electric Blue</option>
                  <option value="crimson-gold">Festival Crimson &amp; Gold</option>
                  <option value="emerald-navy">Emerald &amp; Navy</option>
                  <option value="custom">Custom Colors</option>
                </select>
              </Field>
              <Field label="Direction">
                <select
                  className={inputCls}
                  value={banner.direction}
                  onChange={(e) => updateBanner({ direction: e.target.value as 'rtl' | 'ltr' })}
                >
                  <option value="rtl">Right to Left</option>
                  <option value="ltr">Left to Right</option>
                </select>
              </Field>
              <Field label="Animation Speed (seconds / loop)" hint="Lower = faster, higher = slower">
                <input
                  type="number"
                  min={10}
                  max={80}
                  className={inputCls}
                  value={banner.speedSeconds}
                  onChange={(e) => updateBanner({ speedSeconds: Number(e.target.value) || 26 })}
                />
              </Field>
              <Field label="Banner Height (px)">
                <input
                  type="number"
                  min={36}
                  max={72}
                  className={inputCls}
                  value={banner.heightPx}
                  onChange={(e) => updateBanner({ heightPx: Number(e.target.value) || 44 })}
                />
              </Field>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Field label="Font Size">
                <select
                  className={inputCls}
                  value={banner.fontSize}
                  onChange={(e) =>
                    updateBanner({ fontSize: e.target.value as MovingOfferBannerConfig['fontSize'] })
                  }
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Normal</option>
                  <option value="large">Large</option>
                </select>
              </Field>
              <Field label="WhatsApp Button Text">
                <input
                  className={inputCls}
                  value={banner.buttonLabel}
                  onChange={(e) => updateBanner({ buttonLabel: e.target.value })}
                />
              </Field>
              <div className="flex items-end pb-1">
                <ToggleRow
                  label="Show WhatsApp Button"
                  checked={banner.showWhatsappButton}
                  onChange={(v) => updateBanner({ showWhatsappButton: v })}
                />
              </div>
            </div>

            <Field label="Banner WhatsApp Enquiry Message">
              <input
                className={inputCls}
                value={banner.whatsappMessage}
                onChange={(e) => updateBanner({ whatsappMessage: e.target.value })}
              />
            </Field>

            <div className="pt-3 border-t border-slate-100 space-y-3">
              <ToggleRow
                label="Enable Offer Start & Expiry Schedule"
                description="Automatically hide the banner outside these dates."
                checked={banner.enableExpiry}
                onChange={(v) => updateBanner({ enableExpiry: v })}
              />
              {banner.enableExpiry && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Start Date">
                    <input
                      type="date"
                      className={inputCls}
                      value={banner.startDate}
                      onChange={(e) => updateBanner({ startDate: e.target.value })}
                    />
                  </Field>
                  <Field label="Expiry Date">
                    <input
                      type="date"
                      className={inputCls}
                      value={banner.expiryDate}
                      onChange={(e) => updateBanner({ expiryDate: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ============ TAB 2: ADMISSION POPUP MANAGER ============ */}
      {subTab === 'popup' && (
        <div className="space-y-4">
          {/* Live Desktop / Mobile Popup Preview */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#081548]">Live Popup Preview</span>
              <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setPopupPreviewMode('desktop')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    popupPreviewMode === 'desktop'
                      ? 'bg-white text-[#081548] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPopupPreviewMode('mobile')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    popupPreviewMode === 'mobile'
                      ? 'bg-white text-[#081548] shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile (390px)</span>
                </button>
              </div>
            </div>
            <div className="p-3 bg-slate-100 flex justify-center">
              <div className={popupPreviewMode === 'mobile' ? 'w-[390px] max-w-full' : 'w-full max-w-4xl'}>
                <AdmissionOfferPopup
                  content={draft}
                  forceOpen={true}
                  forceViewport={popupPreviewMode}
                />
              </div>
            </div>
          </div>

          {/* Popup Editor Sub-Groups */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'content' as const, label: 'Content Controls' },
              { id: 'design' as const, label: 'Design Controls' },
              { id: 'behaviour' as const, label: 'Behaviour & Timing' },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setPopupGroup(g.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  popupGroup === g.id
                    ? 'bg-[#1d4ed8] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
            {popupGroup === 'content' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Popup Heading">
                    <input
                      className={inputCls}
                      value={popup.heading}
                      onChange={(e) => updatePopup({ heading: e.target.value })}
                    />
                  </Field>
                  <Field label="Optional Offer Badge">
                    <input
                      className={inputCls}
                      value={popup.badgeText}
                      onChange={(e) => updatePopup({ badgeText: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="Main Offer Text">
                  <input
                    className={inputCls}
                    value={popup.mainOffer}
                    onChange={(e) => updatePopup({ mainOffer: e.target.value })}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={popup.description}
                    onChange={(e) => updatePopup({ description: e.target.value })}
                  />
                </Field>
                <Field label="Optional Countdown / Urgency Text">
                  <input
                    className={inputCls}
                    value={popup.countdownText}
                    onChange={(e) => updatePopup({ countdownText: e.target.value })}
                  />
                </Field>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Primary Button Text (WhatsApp)">
                    <input
                      className={inputCls}
                      value={popup.buttonLabel}
                      onChange={(e) => updatePopup({ buttonLabel: e.target.value })}
                    />
                  </Field>
                  <Field label="Close Button Text">
                    <input
                      className={inputCls}
                      value={popup.closeButtonLabel}
                      onChange={(e) => updatePopup({ closeButtonLabel: e.target.value })}
                    />
                  </Field>
                </div>
                <Field label="WhatsApp Enquiry Message">
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={popup.whatsappMessage}
                    onChange={(e) => updatePopup({ whatsappMessage: e.target.value })}
                  />
                </Field>
                <ToggleRow
                  label="Show Popup Image"
                  checked={popup.showImage}
                  onChange={(v) => updatePopup({ showImage: v })}
                />
                {popup.showImage && (
                  <ImageUploadField
                    label="Popup Offer Image"
                    value={popup.imageUrl}
                    onChange={(url) => updatePopup({ imageUrl: url })}
                    onNotify={onNotify}
                  />
                )}
              </>
            )}

            {popupGroup === 'design' && (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Field label="Background Start">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.bgColor}
                      onChange={(e) => updatePopup({ bgColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Background End">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.bgColorEnd}
                      onChange={(e) => updatePopup({ bgColorEnd: e.target.value })}
                    />
                  </Field>
                  <Field label="Heading Color">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.headingColor}
                      onChange={(e) => updatePopup({ headingColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Main Offer Color">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.offerTextColor}
                      onChange={(e) => updatePopup({ offerTextColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Button Color">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.buttonBgColor}
                      onChange={(e) => updatePopup({ buttonBgColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Button Text">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.buttonTextColor}
                      onChange={(e) => updatePopup({ buttonTextColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Border Color">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.borderColor}
                      onChange={(e) => updatePopup({ borderColor: e.target.value })}
                    />
                  </Field>
                  <Field label="Body Text Color">
                    <input
                      type="color"
                      className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                      value={popup.textColor}
                      onChange={(e) => updatePopup({ textColor: e.target.value })}
                    />
                  </Field>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Field label="Frame Style">
                    <select
                      className={inputCls}
                      value={popup.frameStyle}
                      onChange={(e) =>
                        updatePopup({ frameStyle: e.target.value as AdmissionPopupConfig['frameStyle'] })
                      }
                    >
                      <option value="gold-premium">Gold Premium Frame</option>
                      <option value="neon-glow">Neon Blue Glow Frame</option>
                      <option value="sharp-border">Sharp Border</option>
                      <option value="clean-flat">Clean Minimal</option>
                    </select>
                  </Field>
                  <Field label="Shadow">
                    <select
                      className={inputCls}
                      value={popup.shadowStyle}
                      onChange={(e) =>
                        updatePopup({ shadowStyle: e.target.value as AdmissionPopupConfig['shadowStyle'] })
                      }
                    >
                      <option value="strong">Strong Depth</option>
                      <option value="soft">Soft</option>
                      <option value="none">None</option>
                    </select>
                  </Field>
                  <Field label="Font Size">
                    <select
                      className={inputCls}
                      value={popup.fontSizeScale}
                      onChange={(e) =>
                        updatePopup({ fontSizeScale: e.target.value as AdmissionPopupConfig['fontSizeScale'] })
                      }
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="large">Large</option>
                    </select>
                  </Field>
                  <Field label="Border Radius">
                    <select
                      className={inputCls}
                      value={popup.borderRadius}
                      onChange={(e) =>
                        updatePopup({ borderRadius: e.target.value as AdmissionPopupConfig['borderRadius'] })
                      }
                    >
                      <option value="rounded-xl">Medium (12px)</option>
                      <option value="rounded-2xl">Large (16px)</option>
                      <option value="rounded-3xl">Extra Rounded (24px)</option>
                    </select>
                  </Field>
                  <Field label="Image Position">
                    <select
                      className={inputCls}
                      value={popup.imagePosition}
                      onChange={(e) =>
                        updatePopup({ imagePosition: e.target.value as AdmissionPopupConfig['imagePosition'] })
                      }
                    >
                      <option value="left">Left Side</option>
                      <option value="right">Right Side</option>
                      <option value="top">Top Banner</option>
                    </select>
                  </Field>
                  <Field label="Image Size">
                    <select
                      className={inputCls}
                      value={popup.imageSize}
                      onChange={(e) =>
                        updatePopup({ imageSize: e.target.value as AdmissionPopupConfig['imageSize'] })
                      }
                    >
                      <option value="small">Small</option>
                      <option value="medium">Medium</option>
                      <option value="large">Large</option>
                    </select>
                  </Field>
                  <Field label="Popup Width">
                    <select
                      className={inputCls}
                      value={popup.popupWidth}
                      onChange={(e) =>
                        updatePopup({ popupWidth: e.target.value as AdmissionPopupConfig['popupWidth'] })
                      }
                    >
                      <option value="compact">Compact</option>
                      <option value="normal">Normal</option>
                      <option value="wide">Wide</option>
                    </select>
                  </Field>
                  <Field label="Popup Height">
                    <select
                      className={inputCls}
                      value={popup.popupHeight}
                      onChange={(e) =>
                        updatePopup({ popupHeight: e.target.value as AdmissionPopupConfig['popupHeight'] })
                      }
                    >
                      <option value="auto">Auto (Best Fit)</option>
                      <option value="tall">Tall Showcase</option>
                    </select>
                  </Field>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ToggleRow
                    label="Enable Gradient Background"
                    checked={popup.gradientEnabled}
                    onChange={(v) => updatePopup({ gradientEnabled: v })}
                  />
                  <ToggleRow
                    label="Enable Glow Effect"
                    checked={popup.glowEnabled}
                    onChange={(v) => updatePopup({ glowEnabled: v })}
                  />
                </div>
              </>
            )}

            {popupGroup === 'behaviour' && (
              <>
                <ToggleRow
                  label="Enable Automatic Admission Popup"
                  description="Shows the highest-priority active popup offer when visitors open the site."
                  checked={popup.enabled}
                  onChange={(v) => updatePopup({ enabled: v })}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Field label="Display Delay (seconds)">
                    <input
                      type="number"
                      min={0}
                      max={30}
                      className={inputCls}
                      value={popup.delaySeconds}
                      onChange={(e) => updatePopup({ delaySeconds: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </Field>
                  <Field label="Auto-Close After (seconds)" hint="0 disables auto-close">
                    <input
                      type="number"
                      min={0}
                      max={60}
                      className={inputCls}
                      value={popup.autoCloseSeconds}
                      onChange={(e) => updatePopup({ autoCloseSeconds: Math.max(0, Number(e.target.value) || 0) })}
                    />
                  </Field>
                  <Field label="Display Frequency">
                    <select
                      className={inputCls}
                      value={popup.frequency}
                      onChange={(e) =>
                        updatePopup({ frequency: e.target.value as AdmissionPopupConfig['frequency'] })
                      }
                    >
                      <option value="once_per_session">Once per Session (Default)</option>
                      <option value="every_visit">Every Website Visit</option>
                      <option value="once_per_day">Once per Day</option>
                      <option value="custom_minutes">Custom Cooldown (minutes)</option>
                    </select>
                  </Field>
                  <Field label="Show On Devices">
                    <select
                      className={inputCls}
                      value={popup.deviceTarget}
                      onChange={(e) =>
                        updatePopup({ deviceTarget: e.target.value as AdmissionPopupConfig['deviceTarget'] })
                      }
                    >
                      <option value="all">All Devices</option>
                      <option value="desktop">Desktop &amp; Laptop Only</option>
                      <option value="mobile">Mobile Only</option>
                    </select>
                  </Field>
                </div>

                {popup.frequency === 'custom_minutes' && (
                  <Field label="Cooldown Period (minutes)">
                    <input
                      type="number"
                      min={1}
                      max={10080}
                      className={`${inputCls} max-w-xs`}
                      value={popup.cooldownMinutes}
                      onChange={(e) => updatePopup({ cooldownMinutes: Math.max(1, Number(e.target.value) || 60) })}
                    />
                  </Field>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ToggleRow
                    label="Show Close (X) Button"
                    checked={popup.showCloseButton}
                    onChange={(v) => updatePopup({ showCloseButton: v })}
                  />
                  <ToggleRow
                    label="Show WhatsApp Enroll Button"
                    checked={popup.showWhatsappButton}
                    onChange={(v) => updatePopup({ showWhatsappButton: v })}
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <ToggleRow
                    label="Enable Start & Expiry Dates"
                    checked={popup.enableExpiry}
                    onChange={(v) => updatePopup({ enableExpiry: v })}
                  />
                  {popup.enableExpiry && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Start Date">
                        <input
                          type="date"
                          className={inputCls}
                          value={popup.startDate}
                          onChange={(e) => updatePopup({ startDate: e.target.value })}
                        />
                      </Field>
                      <Field label="Expiry Date">
                        <input
                          type="date"
                          className={inputCls}
                          value={popup.expiryDate}
                          onChange={(e) => updatePopup({ expiryDate: e.target.value })}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ============ TAB 3: MULTIPLE PROMO OFFERS MANAGER ============ */}
      {subTab === 'offers' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-[#081548]">
                Manage Multiple Promotional Offers
              </h3>
              <p className="text-xs text-slate-500">
                Only the highest-priority active offer (lowest priority number) appears in the popup or moving banner — no overlapping popups.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                setEditingOffer({
                  id: `promo-${Date.now()}`,
                  title: '',
                  badgeText: 'LIMITED OFFER',
                  heading: '🎉 SPECIAL ADMISSION OFFER!',
                  mainOffer: '',
                  description: '',
                  emoji: '🎉',
                  imageUrl: '/images/ref-training-lab.webp',
                  buttonLabel: 'ENROLL NOW',
                  whatsappMessage: 'Hello Klik Computer, I would like to enquire about this special offer.',
                  target: 'both',
                  priority: promos.length + 1,
                  active: true,
                  enableExpiry: false,
                  startDate: '',
                  expiryDate: '',
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Offer</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {promos
              .slice()
              .sort((a, b) => a.priority - b.priority)
              .map((offer) => (
                <div
                  key={offer.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-[#081548] text-white text-[10px] font-bold">
                        P{offer.priority}
                      </span>
                      <span className="font-bold text-sm text-[#081548]">
                        {offer.title || offer.mainOffer}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-[#11329e] text-[10px] font-bold uppercase">
                        {offer.target}
                      </span>
                      {offer.enableExpiry && offer.expiryDate && (
                        <span className="text-[11px] text-amber-700 font-semibold">
                          Expires {offer.expiryDate}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-1 truncate">
                      {offer.mainOffer} — {offer.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((d) => ({
                          ...d,
                          promoOffers: (d.promoOffers || []).map((x) =>
                            x.id === offer.id ? { ...x, active: !x.active } : x
                          ),
                        }))
                      }
                      className={`p-2 rounded-lg border cursor-pointer ${
                        offer.active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-slate-200 border-slate-300 text-slate-600'
                      }`}
                      aria-label={offer.active ? 'Deactivate offer' : 'Activate offer'}
                    >
                      {offer.active ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingOffer({ ...offer })}
                      className="px-3 py-1.5 rounded-lg bg-blue-50 text-[#11329e] text-xs font-bold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        mutateDraft((d) => ({
                          ...d,
                          promoOffers: (d.promoOffers || []).filter((x) => x.id !== offer.id),
                        }))
                      }
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label="Delete offer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Offer Editor Modal */}
      {editingOffer && (
        <div
          className="fixed inset-0 z-[95] bg-slate-950/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 bg-[#081548] text-white font-display font-bold flex items-center justify-between">
              <span>{promos.some((x) => x.id === editingOffer.id) ? 'Edit Offer' : 'Add New Offer'}</span>
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                className="text-xs font-semibold text-blue-100 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field label="Internal Offer Title">
                  <input
                    className={inputCls}
                    value={editingOffer.title}
                    onChange={(e) => setEditingOffer({ ...editingOffer, title: e.target.value })}
                  />
                </Field>
                <Field label="Display In">
                  <select
                    className={inputCls}
                    value={editingOffer.target}
                    onChange={(e) =>
                      setEditingOffer({
                        ...editingOffer,
                        target: e.target.value as PromoOfferItem['target'],
                      })
                    }
                  >
                    <option value="both">Both Banner &amp; Popup</option>
                    <option value="banner">Moving Banner Only</option>
                    <option value="popup">Popup Only</option>
                    <option value="none">Saved / Inactive</option>
                  </select>
                </Field>
                <Field label="Priority (1 = highest)">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    className={inputCls}
                    value={editingOffer.priority}
                    onChange={(e) =>
                      setEditingOffer({ ...editingOffer, priority: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                </Field>
                <Field label="Emoji">
                  <input
                    className={inputCls}
                    value={editingOffer.emoji}
                    onChange={(e) => setEditingOffer({ ...editingOffer, emoji: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Offer Heading">
                <input
                  className={inputCls}
                  value={editingOffer.heading}
                  onChange={(e) => setEditingOffer({ ...editingOffer, heading: e.target.value })}
                />
              </Field>
              <Field label="Main Offer Highlight">
                <input
                  className={inputCls}
                  value={editingOffer.mainOffer}
                  onChange={(e) => setEditingOffer({ ...editingOffer, mainOffer: e.target.value })}
                />
              </Field>
              <Field label="Description">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={editingOffer.description}
                  onChange={(e) => setEditingOffer({ ...editingOffer, description: e.target.value })}
                />
              </Field>
              <Field label="WhatsApp Enquiry Message">
                <input
                  className={inputCls}
                  value={editingOffer.whatsappMessage}
                  onChange={(e) => setEditingOffer({ ...editingOffer, whatsappMessage: e.target.value })}
                />
              </Field>
              <ImageUploadField
                label="Offer Image"
                value={editingOffer.imageUrl}
                onChange={(url) => setEditingOffer({ ...editingOffer, imageUrl: url })}
                onNotify={onNotify}
              />
              <ToggleRow
                label="Active"
                checked={editingOffer.active}
                onChange={(v) => setEditingOffer({ ...editingOffer, active: v })}
              />
              <ToggleRow
                label="Enable Expiry Schedule"
                checked={editingOffer.enableExpiry}
                onChange={(v) => setEditingOffer({ ...editingOffer, enableExpiry: v })}
              />
              {editingOffer.enableExpiry && (
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Start Date">
                    <input
                      type="date"
                      className={inputCls}
                      value={editingOffer.startDate}
                      onChange={(e) => setEditingOffer({ ...editingOffer, startDate: e.target.value })}
                    />
                  </Field>
                  <Field label="Expiry Date">
                    <input
                      type="date"
                      className={inputCls}
                      value={editingOffer.expiryDate}
                      onChange={(e) => setEditingOffer({ ...editingOffer, expiryDate: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingOffer(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingOffer.title.trim() && !editingOffer.mainOffer.trim()) {
                    onNotify('Enter an offer title or main offer text.', 'error');
                    return;
                  }
                  mutateDraft((d) => {
                    const list = d.promoOffers || [];
                    const exists = list.some((x) => x.id === editingOffer.id);
                    return {
                      ...d,
                      promoOffers: exists
                        ? list.map((x) => (x.id === editingOffer.id ? editingOffer : x))
                        : [...list, editingOffer],
                    };
                  });
                  setEditingOffer(null);
                  onNotify('Offer saved to draft.');
                }}
                className="px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
              >
                Save Offer
              </button>
            </div>
          </div>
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
                Restore Previous Design Version
              </h3>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="text-xs font-bold text-slate-500 cursor-pointer"
              >
                Close
              </button>
            </div>
            {historyBusy ? (
              <div className="py-6 text-center text-sm text-slate-500">Loading history...</div>
            ) : historyItems.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl border border-slate-200">
                No previous published versions stored yet. Publish once to start saving version history.
              </div>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {historyItems.map((h) => (
                  <div
                    key={`${h.version}-${h.publishedAt}`}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50"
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
                      className="px-3 py-1.5 rounded-lg bg-[#081548] text-white text-xs font-bold cursor-pointer"
                    >
                      Restore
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
