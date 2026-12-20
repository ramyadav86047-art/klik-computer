'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  HomeServiceCard,
  ServiceCategoryItem,
  ServiceGalleryItem,
  ServiceItem,
  SiteContent,
} from '@/lib/cms-types';
import { ICON_OPTIONS } from '@/lib/icon-map';
import {
  Field,
  ImageUploadField,
  inputCls,
  ToggleRow,
} from './AdminUiPrimitives';

interface AdminServicesManagerProps {
  draft: SiteContent;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

type SubTab = 'home' | 'hero' | 'categories' | 'gallery' | 'why';

function moveItem<T>(arr: T[], from: number, to: number): T[] {
  const next = [...arr];
  if (to < 0 || to >= next.length) return next;
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function AdminServicesManager({
  draft,
  mutateDraft,
  onNotify,
}: AdminServicesManagerProps) {
  const [subTab, setSubTab] = useState<SubTab>('home');
  const [expandedCatId, setExpandedCatId] = useState<string>(
    draft.services.categories[0]?.id || ''
  );

  const s = draft.services;

  const updateServices = (
    updater: (prev: SiteContent['services']) => SiteContent['services']
  ) => {
    mutateDraft((d) => ({ ...d, services: updater(d.services) }));
  };

  const sortedHomeCards = [...s.homeCards].sort((a, b) => a.order - b.order);
  const sortedCategories = [...s.categories].sort((a, b) => a.order - b.order);
  const sortedGallery = [...s.gallery].sort((a, b) => a.order - b.order);

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'home' as const, label: 'Home Showroom (3 Cards)' },
            { id: 'hero' as const, label: 'Service Page Hero' },
            { id: 'categories' as const, label: `Categories & Items (${s.categories.length})` },
            { id: 'gallery' as const, label: 'Product Gallery' },
            { id: 'why' as const, label: 'Why Choose Us' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                subTab === tab.id
                  ? 'bg-[#081548] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          href="/service?preview=1"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#11329e] text-xs font-bold whitespace-nowrap"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Preview Service Page</span>
        </Link>
      </div>

      {/* 1. HOME SHOWROOM SECTION & 3 CARDS */}
      {subTab === 'home' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <ToggleRow
              label="Show Computer Repair, Sales & Service Section on Home Page"
              description="When hidden, the Home page collapses this band smoothly with zero empty space."
              checked={s.homeSectionVisible}
              onChange={(v) =>
                updateServices((prev) => ({ ...prev, homeSectionVisible: v }))
              }
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Eyebrow Text">
                <input
                  className={inputCls}
                  value={s.homeSectionEyebrow}
                  onChange={(e) =>
                    updateServices((prev) => ({
                      ...prev,
                      homeSectionEyebrow: e.target.value,
                    }))
                  }
                />
              </Field>
              <Field label="Section Heading">
                <input
                  className={inputCls}
                  value={s.homeSectionTitle}
                  onChange={(e) =>
                    updateServices((prev) => ({
                      ...prev,
                      homeSectionTitle: e.target.value,
                    }))
                  }
                />
              </Field>
            </div>
            <Field label="Section Subtitle">
              <textarea
                rows={2}
                className={inputCls}
                value={s.homeSectionSubtitle}
                onChange={(e) =>
                  updateServices((prev) => ({
                    ...prev,
                    homeSectionSubtitle: e.target.value,
                  }))
                }
              />
            </Field>
          </div>

          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-[#081548]">
              Home Showroom Cards ({sortedHomeCards.length})
            </h3>
            <button
              type="button"
              onClick={() => {
                const next: HomeServiceCard = {
                  id: `home-card-${Date.now()}`,
                  title: 'NEW SERVICE CARD',
                  subtitle: 'Short subtitle',
                  description: 'Describe this computer service offering.',
                  items: ['Service item 1', 'Service item 2'],
                  iconKey: 'Wrench',
                  accentFrom: '#1d4ed8',
                  accentTo: '#5b21b6',
                  viewButtonLabel: 'View Services',
                  targetCategoryId: s.categories[0]?.id || '',
                  whatsappButtonLabel: 'WhatsApp Enquiry',
                  whatsappMessage:
                    'Hello Klik Computer, I want to enquire about your services.',
                  enabled: true,
                  order: s.homeCards.length + 1,
                };
                updateServices((prev) => ({
                  ...prev,
                  homeCards: [...prev.homeCards, next],
                }));
                onNotify('Added home service card.');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Home Card</span>
            </button>
          </div>

          <div className="space-y-4">
            {sortedHomeCards.map((card, idx) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="font-display font-bold text-sm text-[#081548]">
                    {idx + 1}. {card.title}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateServices((prev) => {
                          const reordered = moveItem(sortedHomeCards, idx, idx - 1).map(
                            (c, i) => ({ ...c, order: i + 1 })
                          );
                          return { ...prev, homeCards: reordered };
                        })
                      }
                      className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedHomeCards.length - 1}
                      onClick={() =>
                        updateServices((prev) => {
                          const reordered = moveItem(sortedHomeCards, idx, idx + 1).map(
                            (c, i) => ({ ...c, order: i + 1 })
                          );
                          return { ...prev, homeCards: reordered };
                        })
                      }
                      className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id ? { ...c, enabled: !c.enabled } : c
                          ),
                        }))
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                        card.enabled
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {card.enabled ? 'Visible' : 'Hidden'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.filter((c) => c.id !== card.id),
                        }));
                        onNotify('Home card deleted from draft.');
                      }}
                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                      aria-label={`Delete ${card.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field label="Card Title">
                    <input
                      className={inputCls}
                      value={card.title}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id ? { ...c, title: e.target.value } : c
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Subtitle">
                    <input
                      className={inputCls}
                      value={card.subtitle}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id ? { ...c, subtitle: e.target.value } : c
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Icon">
                    <select
                      className={inputCls}
                      value={card.iconKey}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id ? { ...c, iconKey: e.target.value } : c
                          ),
                        }))
                      }
                    >
                      {ICON_OPTIONS.map((k) => (
                        <option key={k} value={k}>
                          {k}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <Field label="Description">
                  <textarea
                    rows={2}
                    className={inputCls}
                    value={card.description}
                    onChange={(e) =>
                      updateServices((prev) => ({
                        ...prev,
                        homeCards: prev.homeCards.map((c) =>
                          c.id === card.id ? { ...c, description: e.target.value } : c
                        ),
                      }))
                    }
                  />
                </Field>

                <Field label="Bullet Items (one per line)">
                  <textarea
                    rows={4}
                    className={inputCls}
                    value={card.items.join('\n')}
                    onChange={(e) =>
                      updateServices((prev) => ({
                        ...prev,
                        homeCards: prev.homeCards.map((c) =>
                          c.id === card.id
                            ? {
                                ...c,
                                items: e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              }
                            : c
                        ),
                      }))
                    }
                  />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <Field label="View Button Text">
                    <input
                      className={inputCls}
                      value={card.viewButtonLabel}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id
                              ? { ...c, viewButtonLabel: e.target.value }
                              : c
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Target Service Category">
                    <select
                      className={inputCls}
                      value={card.targetCategoryId}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id
                              ? { ...c, targetCategoryId: e.target.value }
                              : c
                          ),
                        }))
                      }
                    >
                      <option value="">All Categories</option>
                      {sortedCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.code}. {cat.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="WhatsApp Button Text">
                    <input
                      className={inputCls}
                      value={card.whatsappButtonLabel}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          homeCards: prev.homeCards.map((c) =>
                            c.id === card.id
                              ? { ...c, whatsappButtonLabel: e.target.value }
                              : c
                          ),
                        }))
                      }
                    />
                  </Field>
                </div>

                <Field label="Pre-filled WhatsApp Enquiry Message">
                  <input
                    className={inputCls}
                    value={card.whatsappMessage}
                    onChange={(e) =>
                      updateServices((prev) => ({
                        ...prev,
                        homeCards: prev.homeCards.map((c) =>
                          c.id === card.id
                            ? { ...c, whatsappMessage: e.target.value }
                            : c
                        ),
                      }))
                    }
                  />
                </Field>

                <ImageUploadField
                  label="Optional Card Header Photo"
                  value={card.imageUrl || ''}
                  onChange={(url) =>
                    updateServices((prev) => ({
                      ...prev,
                      homeCards: prev.homeCards.map((c) =>
                        c.id === card.id ? { ...c, imageUrl: url } : c
                      ),
                    }))
                  }
                  onNotify={onNotify}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. SERVICE PAGE HERO & HEADINGS */}
      {subTab === 'hero' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Service Page Hero Title">
              <input
                className={inputCls}
                value={s.pageHeroTitle}
                onChange={(e) =>
                  updateServices((prev) => ({ ...prev, pageHeroTitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Service Page Subtitle">
              <input
                className={inputCls}
                value={s.pageHeroSubtitle}
                onChange={(e) =>
                  updateServices((prev) => ({
                    ...prev,
                    pageHeroSubtitle: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Hero Highlight Line">
            <input
              className={inputCls}
              value={s.pageHeroBadgeText}
              onChange={(e) =>
                updateServices((prev) => ({
                  ...prev,
                  pageHeroBadgeText: e.target.value,
                }))
              }
            />
          </Field>
          <Field label="Hero Description">
            <textarea
              rows={3}
              className={inputCls}
              value={s.pageHeroDescription}
              onChange={(e) =>
                updateServices((prev) => ({
                  ...prev,
                  pageHeroDescription: e.target.value,
                }))
              }
            />
          </Field>
          <ImageUploadField
            label="Service Showcase Banner Image"
            value={s.pageHeroBannerImage}
            onChange={(url) =>
              updateServices((prev) => ({ ...prev, pageHeroBannerImage: url }))
            }
            onNotify={onNotify}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            <Field label="Categories Section Title">
              <input
                className={inputCls}
                value={s.categoriesSectionTitle}
                onChange={(e) =>
                  updateServices((prev) => ({
                    ...prev,
                    categoriesSectionTitle: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Enquiry Section Title">
              <input
                className={inputCls}
                value={s.enquiryTitle}
                onChange={(e) =>
                  updateServices((prev) => ({
                    ...prev,
                    enquiryTitle: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Categories Section Subtitle">
            <textarea
              rows={2}
              className={inputCls}
              value={s.categoriesSectionSubtitle}
              onChange={(e) =>
                updateServices((prev) => ({
                  ...prev,
                  categoriesSectionSubtitle: e.target.value,
                }))
              }
            />
          </Field>
        </div>
      )}

      {/* 3. CATEGORIES & INDIVIDUAL SERVICES / PRODUCTS */}
      {subTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Show/hide categories, reorder them, and add, edit, or delete individual services and hardware products.
            </p>
            <button
              type="button"
              onClick={() => {
                const nextLetter = String.fromCharCode(65 + s.categories.length);
                const newCat: ServiceCategoryItem = {
                  id: `cat-${Date.now()}`,
                  code: nextLetter,
                  title: 'New Service Category',
                  subtitle: 'Category subtitle',
                  description: 'Describe what this category covers.',
                  iconKey: 'Wrench',
                  accentColor: '#1d4ed8',
                  enabled: true,
                  order: s.categories.length + 1,
                  items: [],
                };
                updateServices((prev) => ({
                  ...prev,
                  categories: [...prev.categories, newCat],
                }));
                setExpandedCatId(newCat.id);
                onNotify('New category added.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Category</span>
            </button>
          </div>

          <div className="space-y-3">
            {sortedCategories.map((cat, idx) => {
              const isExpanded = expandedCatId === cat.id;
              const sortedItems = [...cat.items].sort((a, b) => a.order - b.order);

              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
                >
                  {/* Category Header Bar */}
                  <div className="px-4 py-3.5 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setExpandedCatId(isExpanded ? '' : cat.id)}
                      className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-4 h-4 text-[#1d4ed8] shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: cat.accentColor }}
                      />
                      <span className="font-display font-bold text-sm text-[#081548] truncate">
                        {cat.code}. {cat.title}
                      </span>
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        ({cat.items.filter((i) => i.enabled).length}/{cat.items.length} active)
                      </span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          updateServices((prev) => ({
                            ...prev,
                            categories: moveItem(sortedCategories, idx, idx - 1).map(
                              (c, i) => ({ ...c, order: i + 1 })
                            ),
                          }))
                        }
                        className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                        aria-label="Move category up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sortedCategories.length - 1}
                        onClick={() =>
                          updateServices((prev) => ({
                            ...prev,
                            categories: moveItem(sortedCategories, idx, idx + 1).map(
                              (c, i) => ({ ...c, order: i + 1 })
                            ),
                          }))
                        }
                        className="p-1.5 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                        aria-label="Move category down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateServices((prev) => ({
                            ...prev,
                            categories: prev.categories.map((c) =>
                              c.id === cat.id ? { ...c, enabled: !c.enabled } : c
                            ),
                          }))
                        }
                        className={`p-1.5 rounded-lg border cursor-pointer ${
                          cat.enabled
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            : 'bg-slate-200 border-slate-300 text-slate-600'
                        }`}
                        aria-label={cat.enabled ? 'Hide category' : 'Show category'}
                      >
                        {cat.enabled ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateServices((prev) => ({
                            ...prev,
                            categories: prev.categories.filter((c) => c.id !== cat.id),
                          }));
                          onNotify('Category removed from draft.');
                        }}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label={`Delete ${cat.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Category Details & Items */}
                  {isExpanded && (
                    <div className="p-5 space-y-5 border-t border-slate-100">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <Field label="Code (A–G)">
                          <input
                            className={inputCls}
                            value={cat.code}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id ? { ...c, code: e.target.value } : c
                                ),
                              }))
                            }
                          />
                        </Field>
                        <Field label="Category Title">
                          <input
                            className={inputCls}
                            value={cat.title}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id ? { ...c, title: e.target.value } : c
                                ),
                              }))
                            }
                          />
                        </Field>
                        <Field label="Icon">
                          <select
                            className={inputCls}
                            value={cat.iconKey}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id ? { ...c, iconKey: e.target.value } : c
                                ),
                              }))
                            }
                          >
                            {ICON_OPTIONS.map((k) => (
                              <option key={k} value={k}>
                                {k}
                              </option>
                            ))}
                          </select>
                        </Field>
                        <Field label="Accent Color">
                          <input
                            type="color"
                            className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                            value={cat.accentColor}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id
                                    ? { ...c, accentColor: e.target.value }
                                    : c
                                ),
                              }))
                            }
                          />
                        </Field>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Field label="Subtitle">
                          <input
                            className={inputCls}
                            value={cat.subtitle}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id ? { ...c, subtitle: e.target.value } : c
                                ),
                              }))
                            }
                          />
                        </Field>
                        <Field label="Description">
                          <input
                            className={inputCls}
                            value={cat.description}
                            onChange={(e) =>
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id
                                    ? { ...c, description: e.target.value }
                                    : c
                                ),
                              }))
                            }
                          />
                        </Field>
                      </div>

                      <ImageUploadField
                        label="Optional Category Photo"
                        value={cat.imageUrl || ''}
                        onChange={(url) =>
                          updateServices((prev) => ({
                            ...prev,
                            categories: prev.categories.map((c) =>
                              c.id === cat.id ? { ...c, imageUrl: url } : c
                            ),
                          }))
                        }
                        onNotify={onNotify}
                      />

                      {/* Services / Products list */}
                      <div className="pt-4 border-t border-slate-200 space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display font-bold text-sm text-[#081548]">
                            Services &amp; Products in {cat.title} ({sortedItems.length})
                          </h4>
                          <button
                            type="button"
                            onClick={() => {
                              const nextItem: ServiceItem = {
                                id: `srv-${Date.now()}`,
                                name: 'New Service / Product',
                                description: 'Short explanation of this service or product.',
                                kind: 'service',
                                availabilityNote: '',
                                iconKey: cat.iconKey,
                                buttonLabel: 'Enquire on WhatsApp',
                                whatsappMessage:
                                  'Hello Klik Computer, I want to enquire about this service.',
                                enabled: true,
                                order: cat.items.length + 1,
                              };
                              updateServices((prev) => ({
                                ...prev,
                                categories: prev.categories.map((c) =>
                                  c.id === cat.id
                                    ? { ...c, items: [...c.items, nextItem] }
                                    : c
                                ),
                              }));
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#081548] text-white text-xs font-bold cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Item</span>
                          </button>
                        </div>

                        <div className="space-y-3">
                          {sortedItems.map((item) => (
                            <div
                              key={item.id}
                              className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                            >
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                                <Field label="Name">
                                  <input
                                    className={inputCls}
                                    value={item.name}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? { ...x, name: e.target.value }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  />
                                </Field>
                                <Field label="Type">
                                  <select
                                    className={inputCls}
                                    value={item.kind}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? {
                                                        ...x,
                                                        kind: e.target.value as
                                                          | 'service'
                                                          | 'product',
                                                      }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  >
                                    <option value="service">Service</option>
                                    <option value="product">Product</option>
                                  </select>
                                </Field>
                                <Field label="Icon">
                                  <select
                                    className={inputCls}
                                    value={item.iconKey}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? { ...x, iconKey: e.target.value }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  >
                                    {ICON_OPTIONS.map((k) => (
                                      <option key={k} value={k}>
                                        {k}
                                      </option>
                                    ))}
                                  </select>
                                </Field>
                                <Field label="Availability Label">
                                  <input
                                    className={inputCls}
                                    placeholder="e.g. Enquire for Availability"
                                    value={item.availabilityNote || ''}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? {
                                                        ...x,
                                                        availabilityNote:
                                                          e.target.value,
                                                      }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  />
                                </Field>
                              </div>

                              <Field label="Description">
                                <input
                                  className={inputCls}
                                  value={item.description}
                                  onChange={(e) =>
                                    updateServices((prev) => ({
                                      ...prev,
                                      categories: prev.categories.map((c) =>
                                        c.id === cat.id
                                          ? {
                                              ...c,
                                              items: c.items.map((x) =>
                                                x.id === item.id
                                                  ? {
                                                      ...x,
                                                      description: e.target.value,
                                                    }
                                                  : x
                                              ),
                                            }
                                          : c
                                      ),
                                    }))
                                  }
                                />
                              </Field>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <Field label="Button Label">
                                  <input
                                    className={inputCls}
                                    value={item.buttonLabel}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? {
                                                        ...x,
                                                        buttonLabel: e.target.value,
                                                      }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  />
                                </Field>
                                <Field label="WhatsApp Pre-filled Message">
                                  <input
                                    className={inputCls}
                                    value={item.whatsappMessage}
                                    onChange={(e) =>
                                      updateServices((prev) => ({
                                        ...prev,
                                        categories: prev.categories.map((c) =>
                                          c.id === cat.id
                                            ? {
                                                ...c,
                                                items: c.items.map((x) =>
                                                  x.id === item.id
                                                    ? {
                                                        ...x,
                                                        whatsappMessage:
                                                          e.target.value,
                                                      }
                                                    : x
                                                ),
                                              }
                                            : c
                                        ),
                                      }))
                                    }
                                  />
                                </Field>
                              </div>

                              <ImageUploadField
                                label="Optional Product / Service Image"
                                value={item.imageUrl || ''}
                                onChange={(url) =>
                                  updateServices((prev) => ({
                                    ...prev,
                                    categories: prev.categories.map((c) =>
                                      c.id === cat.id
                                        ? {
                                            ...c,
                                            items: c.items.map((x) =>
                                              x.id === item.id
                                                ? { ...x, imageUrl: url }
                                                : x
                                            ),
                                          }
                                        : c
                                    ),
                                  }))
                                }
                                onNotify={onNotify}
                              />

                              <div className="flex items-center justify-between pt-2 border-t border-slate-200/70">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateServices((prev) => ({
                                      ...prev,
                                      categories: prev.categories.map((c) =>
                                        c.id === cat.id
                                          ? {
                                              ...c,
                                              items: c.items.map((x) =>
                                                x.id === item.id
                                                  ? { ...x, enabled: !x.enabled }
                                                  : x
                                              ),
                                            }
                                          : c
                                      ),
                                    }))
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                                    item.enabled
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {item.enabled ? 'Enabled' : 'Disabled'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateServices((prev) => ({
                                      ...prev,
                                      categories: prev.categories.map((c) =>
                                        c.id === cat.id
                                          ? {
                                              ...c,
                                              items: c.items.filter(
                                                (x) => x.id !== item.id
                                              ),
                                            }
                                          : c
                                      ),
                                    }))
                                  }
                                  className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                >
                                  Delete Item
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. PRODUCT & SERVICE GALLERY */}
      {subTab === 'gallery' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display font-bold text-base text-[#081548]">
              Service Gallery ({sortedGallery.length})
            </h3>
            <button
              type="button"
              onClick={() => {
                const next: ServiceGalleryItem = {
                  id: `sgal-${Date.now()}`,
                  title: 'New Product / Service Photo',
                  caption: '',
                  imageUrl: '/images/hero-workstation.jpg',
                  visible: true,
                  order: s.gallery.length + 1,
                };
                updateServices((prev) => ({ ...prev, gallery: [...prev.gallery, next] }));
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Photo</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Gallery Heading">
              <input
                className={inputCls}
                value={s.galleryTitle}
                onChange={(e) =>
                  updateServices((prev) => ({ ...prev, galleryTitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Gallery Subtitle">
              <input
                className={inputCls}
                value={s.gallerySubtitle}
                onChange={(e) =>
                  updateServices((prev) => ({ ...prev, gallerySubtitle: e.target.value }))
                }
              />
            </Field>
          </div>

          <div className="space-y-3">
            {sortedGallery.map((g) => (
              <div
                key={g.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Field label="Title">
                    <input
                      className={inputCls}
                      value={g.title}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map((x) =>
                            x.id === g.id ? { ...x, title: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Caption">
                    <input
                      className={inputCls}
                      value={g.caption}
                      onChange={(e) =>
                        updateServices((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map((x) =>
                            x.id === g.id ? { ...x, caption: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </Field>
                </div>
                <ImageUploadField
                  label="Gallery Image"
                  value={g.imageUrl}
                  onChange={(url) =>
                    updateServices((prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((x) =>
                        x.id === g.id ? { ...x, imageUrl: url } : x
                      ),
                    }))
                  }
                  onNotify={onNotify}
                />
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      updateServices((prev) => ({
                        ...prev,
                        gallery: prev.gallery.map((x) =>
                          x.id === g.id ? { ...x, visible: !x.visible } : x
                        ),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      g.visible
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {g.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateServices((prev) => ({
                        ...prev,
                        gallery: prev.gallery.filter((x) => x.id !== g.id),
                      }))
                    }
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Delete Photo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. WHY CHOOSE US */}
      {subTab === 'why' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Why Choose Us Heading">
              <input
                className={inputCls}
                value={s.whyTitle}
                onChange={(e) =>
                  updateServices((prev) => ({ ...prev, whyTitle: e.target.value }))
                }
              />
            </Field>
            <Field label="Subtitle">
              <input
                className={inputCls}
                value={s.whySubtitle}
                onChange={(e) =>
                  updateServices((prev) => ({ ...prev, whySubtitle: e.target.value }))
                }
              />
            </Field>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {s.whyItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
              >
                <div className="flex gap-2">
                  <input
                    className={inputCls}
                    value={item.title}
                    onChange={(e) =>
                      updateServices((prev) => ({
                        ...prev,
                        whyItems: prev.whyItems.map((x) =>
                          x.id === item.id ? { ...x, title: e.target.value } : x
                        ),
                      }))
                    }
                  />
                  <select
                    className={`${inputCls} max-w-[125px]`}
                    value={item.iconKey}
                    onChange={(e) =>
                      updateServices((prev) => ({
                        ...prev,
                        whyItems: prev.whyItems.map((x) =>
                          x.id === item.id ? { ...x, iconKey: e.target.value } : x
                        ),
                      }))
                    }
                  >
                    {ICON_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={item.description}
                  onChange={(e) =>
                    updateServices((prev) => ({
                      ...prev,
                      whyItems: prev.whyItems.map((x) =>
                        x.id === item.id ? { ...x, description: e.target.value } : x
                      ),
                    }))
                  }
                />
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      updateServices((prev) => ({
                        ...prev,
                        whyItems: prev.whyItems.map((x) =>
                          x.id === item.id ? { ...x, enabled: !x.enabled } : x
                        ),
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                      item.enabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {item.enabled ? 'Visible' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateServices((prev) => ({
                        ...prev,
                        whyItems: prev.whyItems.filter((x) => x.id !== item.id),
                      }))
                    }
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={() =>
              updateServices((prev) => ({
                ...prev,
                whyItems: [
                  ...prev.whyItems,
                  {
                    id: `why-${Date.now()}`,
                    title: 'New Reason',
                    description: 'Describe why customers trust Klik Computer.',
                    iconKey: 'CheckCircle2',
                    enabled: true,
                  },
                ],
              }))
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#081548] text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </div>
      )}
    </div>
  );
}
