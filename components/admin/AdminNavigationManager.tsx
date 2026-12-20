'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  ExternalLink,
  Eye,
  EyeOff,
  GripVertical,
  History,
  MoreVertical,
  Rocket,
  RotateCcw,
  Save,
  X,
} from 'lucide-react';
import type { NavItem, SiteContent } from '@/lib/cms-types';
import {
  getNavSectionKey,
  normalizeAndSortNavItems,
  reindexNavItems,
  SECTION_METADATA,
} from '@/lib/navigation-order';
import { Field, inputCls } from './AdminUiPrimitives';

interface AdminNavigationManagerProps {
  draft: SiteContent;
  published: SiteContent | null;
  hasUnsaved: boolean;
  saving: boolean;
  publishing: boolean;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
  onSaveDraft: () => Promise<boolean>;
  onPublishLive: () => Promise<void>;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

interface HistoryEntrySummary {
  version: number;
  publishedAt: string;
  summary: string;
}

export function AdminNavigationManager({
  draft,
  published,
  hasUnsaved,
  saving,
  publishing,
  mutateDraft,
  onSaveDraft,
  onPublishLive,
  onNotify,
}: AdminNavigationManagerProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previousLocalOrder, setPreviousLocalOrder] = useState<NavItem[] | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyList, setHistoryList] = useState<HistoryEntrySummary[]>([]);
  const [restoringVersion, setRestoringVersion] = useState<number | null>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  const sortedItems = normalizeAndSortNavItems(draft.navigation.items);

  // Close 3-dot dropdown on outside click or Escape
  useEffect(() => {
    if (!openMenuId) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openMenuId]);

  const applyReorder = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || toIndex < 0 || toIndex >= sortedItems.length) {
      return;
    }
    setPreviousLocalOrder(sortedItems.map((i) => ({ ...i })));
    mutateDraft((d) => {
      const current = normalizeAndSortNavItems(d.navigation.items);
      const [moved] = current.splice(fromIndex, 1);
      if (!moved) return d;
      current.splice(toIndex, 0, moved);
      return {
        ...d,
        navigation: {
          ...d.navigation,
          items: reindexNavItems(current),
        },
      };
    });
    setOpenMenuId(null);
  };

  const handleDragStart = (idx: number, e: React.DragEvent<HTMLDivElement>) => {
    setDragIndex(idx);
    setDragOverIndex(idx);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(idx));
  };

  const handleDragOver = (idx: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== idx) setDragOverIndex(idx);
  };

  const handleDrop = (targetIdx: number, e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const rawFrom = e.dataTransfer.getData('text/plain');
    const parsedFrom = rawFrom !== '' ? Number(rawFrom) : dragIndex;
    if (parsedFrom !== null && Number.isInteger(parsedFrom)) {
      applyReorder(parsedFrom, targetIdx);
    }
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleRestorePreviousOrder = async () => {
    // Instant undo of local drag/reorder before hitting published/history
    if (previousLocalOrder && previousLocalOrder.length > 0) {
      const toRestore = previousLocalOrder;
      setPreviousLocalOrder(null);
      mutateDraft((d) => ({
        ...d,
        navigation: {
          ...d.navigation,
          items: reindexNavItems(toRestore),
        },
      }));
      onNotify('Restored previous unsaved navigation & section order.');
      return;
    }

    // If current draft differs from live published order, revert draft to published order
    const publishedItems = published?.navigation?.items
      ? normalizeAndSortNavItems(published.navigation.items)
      : null;
    const draftSignature = sortedItems.map((i) => `${i.id}:${i.order}`).join('|');
    const pubSignature = publishedItems
      ? publishedItems.map((i) => `${i.id}:${i.order}`).join('|')
      : draftSignature;

    if (publishedItems && draftSignature !== pubSignature) {
      setPreviousLocalOrder(sortedItems.map((i) => ({ ...i })));
      mutateDraft((d) => ({
        ...d,
        navigation: {
          ...d.navigation,
          items: reindexNavItems(publishedItems),
        },
      }));
      onNotify('Reverted draft order to match the live published website.');
      return;
    }

    // Otherwise open version history modal to restore a previous published snapshot
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/admin/history', { cache: 'no-store' });
      if (!res.ok) {
        onNotify('Could not load version history.', 'error');
        setHistoryList([]);
        return;
      }
      const data = (await res.json()) as { history?: HistoryEntrySummary[] };
      setHistoryList(data.history || []);
    } catch {
      onNotify('Network error loading version history.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleRestoreVersion = async (version: number) => {
    setRestoringVersion(version);
    try {
      const res = await fetch('/api/admin/history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KlikCMS',
        },
        body: JSON.stringify({ version }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: SiteContent;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.draft) {
        onNotify(data.error || 'Could not restore previous order.', 'error');
        return;
      }
      setPreviousLocalOrder(sortedItems.map((i) => ({ ...i })));
      const restoredNav = normalizeAndSortNavItems(data.draft.navigation.items);
      mutateDraft((d) => ({
        ...d,
        navigation: {
          ...d.navigation,
          items: restoredNav,
        },
      }));
      setHistoryOpen(false);
      onNotify(`Loaded navigation order from Version ${version}. Click Save Order or Publish Changes.`);
    } catch {
      onNotify('Network error while restoring version.', 'error');
    } finally {
      setRestoringVersion(null);
    }
  };

  const handleSaveOrder = async () => {
    const ok = await onSaveDraft();
    if (ok) {
      setPreviousLocalOrder(null);
    }
  };

  const handlePublish = async () => {
    await onPublishLive();
    setPreviousLocalOrder(null);
  };

  const openHistoryModal = async () => {
    setHistoryOpen(true);
    setHistoryLoading(true);
    try {
      const res = await fetch('/api/admin/history', { cache: 'no-store' });
      if (!res.ok) {
        setHistoryList([]);
        return;
      }
      const data = (await res.json()) as { history?: HistoryEntrySummary[] };
      setHistoryList(data.history || []);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Synchronized Source-of-Truth Overview + Action Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display font-extrabold text-lg text-[#081548]">
              Navigation &amp; Page Section Order Manager
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl">
              Drag rows or use the three-dot menu (<span className="font-bold">⋮</span>) to reorder tabs.
              The exact same order controls the <strong className="text-[#081548]">desktop header</strong>,{' '}
              <strong className="text-[#081548]">mobile/tablet menu</strong>, and the{' '}
              <strong className="text-[#081548]">actual public page sections</strong> as visitors scroll.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => void handleRestorePreviousOrder()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restore Previous Order</span>
            </button>
            <button
              type="button"
              onClick={() => void openHistoryModal()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              title="Browse published versions"
            >
              <History className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">History</span>
            </button>
            <Link
              href="/?preview=1"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#11329e] text-xs font-bold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Preview Website</span>
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSaveOrder()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#081548] hover:bg-[#11329e] disabled:opacity-50 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Order'}</span>
            </button>
            <button
              type="button"
              disabled={publishing}
              onClick={() => void handlePublish()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#7c3aed] hover:brightness-110 disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{publishing ? 'Publishing...' : 'Publish Changes'}</span>
            </button>
          </div>
        </div>

        {/* Live Order Flow Preview */}
        <div className="rounded-xl bg-[#eef3fb] border border-blue-200/70 px-4 py-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#11329e]">
              Live Synchronized Header &amp; Page Section Sequence
            </span>
            {hasUnsaved && (
              <span className="text-[11px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                Unsaved Order
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {sortedItems.map((item, idx) => {
              const sectionKey = getNavSectionKey(item);
              return (
                <div key={item.id} className="inline-flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold border ${
                      item.visible
                        ? 'bg-white border-blue-200 text-[#081548]'
                        : 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                    }`}
                  >
                    <span className="text-[10px] font-mono text-[#1d4ed8]">{idx + 1}.</span>
                    <span>{item.label}</span>
                    {sectionKey && (
                      <span className="text-[10px] font-mono text-slate-400">
                        #{SECTION_METADATA[sectionKey].canonicalId}
                      </span>
                    )}
                  </span>
                  {idx < sortedItems.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA Button + Draggable List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <Field label="Header Right Button Label">
          <input
            className={`${inputCls} max-w-sm`}
            value={draft.navigation.ctaLabel}
            onChange={(e) =>
              mutateDraft((d) => ({
                ...d,
                navigation: { ...d.navigation, ctaLabel: e.target.value },
              }))
            }
          />
        </Field>

        <div ref={menuContainerRef} className="space-y-2.5">
          {sortedItems.map((item, idx) => {
            const sectionKey = getNavSectionKey(item);
            const isDragging = dragIndex === idx;
            const isDropTarget = dragOverIndex === idx && dragIndex !== null && dragIndex !== idx;
            const isMenuOpen = openMenuId === item.id;

            return (
              <div
                key={item.id}
                draggable
                onDragStart={(e) => handleDragStart(idx, e)}
                onDragOver={(e) => handleDragOver(idx, e)}
                onDrop={(e) => handleDrop(idx, e)}
                onDragEnd={handleDragEnd}
                className={`relative flex flex-wrap lg:flex-nowrap items-center gap-3 p-3 rounded-xl border transition-all ${
                  isDragging
                    ? 'opacity-50 border-dashed border-[#1d4ed8] bg-blue-50'
                    : isDropTarget
                    ? 'border-[#1d4ed8] ring-2 ring-[#1d4ed8]/25 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                }`}
              >
                {/* Drag Handle + Position Number */}
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-[#081548] p-1"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </span>
                  <span className="w-7 h-7 rounded-lg bg-[#081548] text-white text-xs font-mono font-bold flex items-center justify-center tabular-nums">
                    {idx + 1}
                  </span>
                </div>

                {/* Label Input */}
                <input
                  className={`${inputCls} max-w-[190px] font-semibold`}
                  value={item.label}
                  aria-label={`Navigation label for position ${idx + 1}`}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      navigation: {
                        ...d.navigation,
                        items: d.navigation.items.map((n) =>
                          n.id === item.id ? { ...n, label: e.target.value } : n
                        ),
                      },
                    }))
                  }
                />

                {/* Link / Section Target */}
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  <input
                    className={`${inputCls} max-w-[170px] font-mono text-xs`}
                    value={item.href}
                    aria-label={`Target link for ${item.label}`}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        navigation: {
                          ...d.navigation,
                          items: d.navigation.items.map((n) =>
                            n.id === item.id ? { ...n, href: e.target.value } : n
                          ),
                        },
                      }))
                    }
                  />
                  {sectionKey && (
                    <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 border border-blue-200/70 text-[11px] font-medium text-[#11329e] whitespace-nowrap">
                      <span>Section:</span>
                      <code className="font-mono font-bold">
                        #{SECTION_METADATA[sectionKey].canonicalId}
                      </code>
                    </span>
                  )}
                </div>

                {/* Quick Actions + Three-Dot Menu (⋮) */}
                <div className="flex items-center gap-1 ml-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => applyReorder(idx, idx - 1)}
                    disabled={idx === 0}
                    title="Move Up"
                    aria-label={`Move ${item.label} up`}
                    className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => applyReorder(idx, idx + 1)}
                    disabled={idx === sortedItems.length - 1}
                    title="Move Down"
                    aria-label={`Move ${item.label} down`}
                    className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((d) => ({
                        ...d,
                        navigation: {
                          ...d.navigation,
                          items: d.navigation.items.map((n) =>
                            n.id === item.id ? { ...n, visible: !n.visible } : n
                          ),
                        },
                      }))
                    }
                    className={`p-2 rounded-lg border cursor-pointer ${
                      item.visible
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-200 border-slate-300 text-slate-600'
                    }`}
                    title={item.visible ? 'Hide from header menu' : 'Show in header menu'}
                    aria-label={item.visible ? `Hide ${item.label}` : `Show ${item.label}`}
                  >
                    {item.visible ? (
                      <Eye className="w-3.5 h-3.5" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" />
                    )}
                  </button>

                  {/* Three-Dot Context Menu */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                      }
                      aria-label={`More actions for ${item.label}`}
                      aria-expanded={isMenuOpen}
                      className={`p-2 rounded-lg border cursor-pointer transition-colors ${
                        isMenuOpen
                          ? 'bg-[#081548] border-[#081548] text-white'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <MoreVertical className="w-3.5 h-3.5" />
                    </button>

                    {isMenuOpen && (
                      <div
                        role="menu"
                        className="absolute right-0 top-full mt-1.5 w-48 rounded-xl bg-white border border-slate-200 shadow-xl shadow-slate-900/12 py-1.5 z-40"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          disabled={idx === 0}
                          onClick={() => applyReorder(idx, 0)}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#11329e] disabled:opacity-35 flex items-center gap-2 cursor-pointer"
                        >
                          <ChevronsUp className="w-3.5 h-3.5" />
                          <span>Move to Top</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={idx === 0}
                          onClick={() => applyReorder(idx, idx - 1)}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#11329e] disabled:opacity-35 flex items-center gap-2 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                          <span>Move Up</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={idx === sortedItems.length - 1}
                          onClick={() => applyReorder(idx, idx + 1)}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#11329e] disabled:opacity-35 flex items-center gap-2 cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                          <span>Move Down</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          disabled={idx === sortedItems.length - 1}
                          onClick={() => applyReorder(idx, sortedItems.length - 1)}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#11329e] disabled:opacity-35 flex items-center gap-2 cursor-pointer"
                        >
                          <ChevronsDown className="w-3.5 h-3.5" />
                          <span>Move to Bottom</span>
                        </button>
                        <div className="h-px bg-slate-100 my-1" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            mutateDraft((d) => ({
                              ...d,
                              navigation: {
                                ...d.navigation,
                                items: d.navigation.items.map((n) =>
                                  n.id === item.id ? { ...n, visible: !n.visible } : n
                                ),
                              },
                            }));
                            setOpenMenuId(null);
                          }}
                          className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#11329e] flex items-center gap-2 cursor-pointer"
                        >
                          {item.visible ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hide Tab</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Show Tab</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Version History Modal for Restoring Previous Navigation Order */}
      {historyOpen && (
        <div
          className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Restore Previous Navigation Order"
          onClick={() => setHistoryOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-[#081548] text-white">
              <div>
                <h3 className="font-display font-bold text-base">
                  Restore Previous Order
                </h3>
                <p className="text-xs text-blue-100/80">
                  Loads only the navigation &amp; section order from a previous published version.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
              {historyLoading ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  Loading published version history...
                </div>
              ) : historyList.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  No previous published versions recorded yet. Once you publish changes, earlier
                  orders are saved automatically here.
                </div>
              ) : (
                historyList.map((entry) => (
                  <div
                    key={entry.version}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#081548]">
                        Version {entry.version}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(entry.publishedAt).toLocaleString()}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={restoringVersion === entry.version}
                      onClick={() => void handleRestoreVersion(entry.version)}
                      className="px-3.5 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#11329e] disabled:opacity-50 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      {restoringVersion === entry.version ? 'Restoring...' : 'Restore Order'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
