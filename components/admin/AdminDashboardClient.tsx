'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Database,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FolderOpen,
  Globe,
  HardDrive,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareQuote,
  Navigation,
  Palette,
  Phone,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  Search,
  Shield,
  Sparkles,
  Star,
  Tag,
  Trash2,
  Upload,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AdmissionEnquiry,
  CourseCategory,
  CourseItem,
  FeatureItem,
  GalleryItem,
  MediaAsset,
  SiteContent,
  TestimonialItem,
} from '@/lib/cms-types';
import { ICON_OPTIONS } from '@/lib/icon-map';
import { cloneContent, defaultSiteContent } from '@/lib/default-content';
import { SafeImage } from '@/components/ui/SafeImage';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminHomepageManager } from './AdminHomepageManager';
import { AdminOffersManager } from './AdminOffersManager';
import { AdminServicesManager } from './AdminServicesManager';
import {
  ConfirmDialog,
  Field,
  ImageUploadField,
  inputCls,
  ToggleRow,
} from './AdminUiPrimitives';

type AdminTab =
  | 'overview'
  | 'home'
  | 'navigation'
  | 'courses'
  | 'services'
  | 'about'
  | 'gallery'
  | 'offer'
  | 'offerBanner'
  | 'admissionPopup'
  | 'features'
  | 'testimonials'
  | 'contact'
  | 'enquiries'
  | 'footer'
  | 'theme'
  | 'seo'
  | 'media'
  | 'backup'
  | 'security';

const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'home', label: 'Homepage Design', icon: Home },
  { id: 'offerBanner', label: 'Offer Banner', icon: Megaphone },
  { id: 'admissionPopup', label: 'Admission Popup', icon: Sparkles },
  { id: 'navigation', label: 'Navigation', icon: Navigation },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'services', label: 'Services & Sales', icon: Wrench },
  { id: 'about', label: 'About Us', icon: FileText },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'offer', label: '1+1 Offer', icon: Tag },
  { id: 'features', label: 'Features', icon: Star },
  { id: 'testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { id: 'contact', label: 'Contact Info', icon: Phone },
  { id: 'enquiries', label: 'Enquiries', icon: Inbox },
  { id: 'footer', label: 'Footer', icon: Globe },
  { id: 'theme', label: 'Theme & Motion', icon: Palette },
  { id: 'seo', label: 'SEO Settings', icon: Search },
  { id: 'media', label: 'Media Library', icon: FolderOpen },
  { id: 'backup', label: 'Backup & Restore', icon: HardDrive },
  { id: 'security', label: 'Security', icon: Shield },
];

const COURSE_CATEGORIES: CourseCategory[] = [
  'Basic Courses',
  'Design & Manufacturing',
  'Advanced Programming',
  'Other Courses',
];

export function AdminDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [isConfigured, setIsConfigured] = useState(true);
  const [credentialSource, setCredentialSource] = useState<'env' | 'database' | 'none'>('none');
  const [storageMode, setStorageMode] = useState<'mysql' | 'local-json'>('local-json');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [enquiries, setEnquiries] = useState<AdmissionEnquiry[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [courseFilter, setCourseFilter] = useState<string>('All');
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    action: () => void;
  } | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordBusy, setPasswordBusy] = useState(false);

  const notify = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 3600);
  }, []);

  const loadAdminData = useCallback(async () => {
    try {
      const [contentRes, enqRes, mediaRes] = await Promise.all([
        fetch('/api/admin/content', { cache: 'no-store' }),
        fetch('/api/enquiries', { cache: 'no-store' }),
        fetch('/api/admin/media', { cache: 'no-store' }),
      ]);
      if (contentRes.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (contentRes.ok) {
        const data = (await contentRes.json()) as {
          draft: SiteContent;
          published: SiteContent;
          storageMode: 'mysql' | 'local-json';
        };
        setDraft(data.draft);
        setPublished(data.published);
        setStorageMode(data.storageMode);
        setHasUnsaved(false);
      }
      if (enqRes.ok) {
        const enqData = (await enqRes.json()) as { enquiries: AdmissionEnquiry[] };
        setEnquiries(enqData.enquiries || []);
      }
      if (mediaRes.ok) {
        const mediaData = (await mediaRes.json()) as { assets: MediaAsset[] };
        setMediaAssets(mediaData.assets || []);
      }
    } catch {
      notify('Unable to load dashboard data.', 'error');
    }
  }, [notify]);

  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        const data = (await res.json()) as {
          authenticated: boolean;
          username: string | null;
          isConfigured: boolean;
          credentialSource: 'env' | 'database' | 'none';
          storageMode: 'mysql' | 'local-json';
        };
        setIsConfigured(data.isConfigured);
        setCredentialSource(data.credentialSource);
        setStorageMode(data.storageMode);
        if (data.authenticated && data.username) {
          setAuthenticated(true);
          setUsername(data.username);
          await loadAdminData();
        }
      } finally {
        setAuthChecked(true);
      }
    };
    void check();
  }, [loadAdminData]);

  // Warn browser before closing tab with unsaved edits
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!hasUnsaved) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [hasUnsaved]);

  const mutateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const next = updater(cloneContent(prev));
      setHasUnsaved(true);
      return next;
    });
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    if (!draft) return false;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'KlikCMS',
        },
        body: JSON.stringify({ content: draft }),
      });
      const data = (await res.json()) as { ok?: boolean; draft?: SiteContent; error?: string };
      if (!res.ok || !data.ok) {
        notify(data.error || 'Could not save draft.', 'error');
        return false;
      }
      if (data.draft) setDraft(data.draft);
      setHasUnsaved(false);
      notify('Draft saved successfully.', 'success');
      return true;
    } catch {
      notify('Network error while saving draft.', 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublishLive = async () => {
    if (hasUnsaved) {
      const saved = await handleSaveDraft();
      if (!saved) return;
    }
    setPublishing(true);
    try {
      const res = await fetch('/api/admin/publish', {
        method: 'POST',
        headers: { 'X-Requested-With': 'KlikCMS' },
      });
      const data = (await res.json()) as {
        ok?: boolean;
        published?: SiteContent;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.published) {
        notify(data.error || 'Publish failed.', 'error');
        return;
      }
      setPublished(data.published);
      setDraft(cloneContent(data.published));
      setHasUnsaved(false);
      notify(`Published live (v${data.published.version}). Public visitors updated automatically.`);
    } catch {
      notify('Network error while publishing.', 'error');
    } finally {
      setPublishing(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setAuthenticated(false);
    setDraft(null);
    setPublished(null);
    setUsername('');
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center">
        <div className="text-sm font-semibold text-[#081548]">
          Loading Admin Console...
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <AdminAuthGate
        isConfigured={isConfigured}
        credentialSource={credentialSource}
        onAuthenticated={(user) => {
          setAuthenticated(true);
          setUsername(user);
          setIsConfigured(true);
          void loadAdminData();
        }}
      />
    );
  }

  if (!draft) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center">
        <div className="text-sm font-semibold text-[#081548]">
          Loading website content...
        </div>
      </div>
    );
  }

  const hasPendingPublish =
    JSON.stringify({ ...draft, updatedAt: '', publishedAt: '' }) !==
    JSON.stringify({ ...(published || draft), updatedAt: '', publishedAt: '' });

  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;
  const offerActive = draft.offer.enabled && !draft.offer.deleted;

  const moveArrayItem = <T,>(arr: T[], from: number, to: number): T[] => {
    const next = [...arr];
    if (to < 0 || to >= next.length) return next;
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    return next;
  };

  const handleBackupImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { draft?: SiteContent; published?: SiteContent };
      setConfirmState({
        title: 'Restore Website Backup?',
        description:
          'This will replace your current draft and live published content with the selected backup file.',
        confirmLabel: 'Restore Backup',
        action: () => {
          void (async () => {
            setConfirmState(null);
            const res = await fetch('/api/admin/backup', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'KlikCMS',
              },
              body: JSON.stringify(parsed),
            });
            const data = (await res.json()) as {
              ok?: boolean;
              draft?: SiteContent;
              published?: SiteContent;
              error?: string;
            };
            if (!res.ok || !data.ok) {
              notify(data.error || 'Restore failed.', 'error');
              return;
            }
            if (data.draft) setDraft(data.draft);
            if (data.published) setPublished(data.published);
            setHasUnsaved(false);
            notify('Website backup restored and published live.');
          })();
        },
      });
    } catch {
      notify('Could not read JSON backup file.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fc] flex">
      {/* Sidebar Overlay on Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Admin Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#081548] text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-white p-0.5 overflow-hidden shrink-0">
              <SafeImage
                src={draft.contact.logoUrl}
                alt="Klik"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm truncate">
                Klik CMS
              </div>
              <div className="text-[11px] text-blue-200/75 truncate">
                {username}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#1d4ed8] to-[#5b21b6] text-white shadow'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.id === 'enquiries' && newEnquiriesCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#ffd426] text-[#081548] text-[10px] font-bold tabular-nums">
                    {newEnquiriesCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Open Live Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-blue-200 hover:bg-red-500/20 hover:text-red-200 text-xs font-semibold cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Action Header */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-[#081548]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="font-display font-bold text-base text-[#081548] truncate">
                {NAV_TABS.find((t) => t.id === activeTab)?.label}
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-2 truncate">
                <span>
                  {storageMode === 'mysql' ? 'Hostinger MySQL' : 'Local Persistent Store'}
                </span>
                {hasUnsaved && (
                  <span className="text-amber-700 font-semibold">· Unsaved edits</span>
                )}
                {!hasUnsaved && hasPendingPublish && (
                  <span className="text-blue-700 font-semibold">· Ready to publish</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/?preview=1"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-[#081548] whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Draft</span>
            </Link>
            <button
              type="button"
              onClick={() => void handleSaveDraft()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handlePublishLive()}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#7c3aed] hover:brightness-110 text-white text-xs font-bold shadow-sm disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>{publishing ? 'Publishing...' : 'Publish Live'}</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 p-4 lg:p-6 max-w-6xl w-full mx-auto space-y-6">
          {/* A. OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Active Courses',
                    value: draft.courses.filter((c) => c.enabled).length,
                    sub: `${draft.courses.length} total courses`,
                  },
                  {
                    label: 'Gallery Photos',
                    value: draft.gallery.filter((g) => g.visible).length,
                    sub: `${draft.gallery.length} total items`,
                  },
                  {
                    label: 'Admission Enquiries',
                    value: enquiries.length,
                    sub: `${newEnquiriesCount} new unread`,
                  },
                  {
                    label: 'Service Categories',
                    value: draft.services.categories.filter((c) => c.enabled).length,
                    sub: `${draft.services.categories.reduce(
                      (sum, c) => sum + c.items.filter((i) => i.enabled).length,
                      0
                    )} active items`,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs"
                  >
                    <div className="text-xs font-semibold text-slate-500">
                      {stat.label}
                    </div>
                    <div className="mt-1 font-display font-extrabold text-2xl text-[#081548] tabular-nums">
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {stat.sub}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h2 className="font-display font-bold text-lg text-[#081548]">
                  Quick Publishing Workflow
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                  All edits you make are saved safely as a <strong>Draft</strong> first
                  so public visitors never see half-finished changes. Click{' '}
                  <strong>Preview Draft</strong> to inspect your updates, then click{' '}
                  <strong>Publish Live</strong> to update open visitor tabs automatically.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('home')}
                    className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#081548] text-sm font-bold cursor-pointer"
                  >
                    Homepage Design &amp; Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offerBanner')}
                    className="px-4 py-2.5 rounded-xl bg-fuchsia-50 hover:bg-fuchsia-100 text-fuchsia-900 text-sm font-bold cursor-pointer"
                  >
                    Moving Offer Banner
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('admissionPopup')}
                    className="px-4 py-2.5 rounded-xl bg-yellow-50 hover:bg-yellow-100 text-amber-900 text-sm font-bold cursor-pointer"
                  >
                    Admission Popup
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#11329e] text-sm font-bold cursor-pointer"
                  >
                    Manage Courses
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('services')}
                    className="px-4 py-2.5 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-900 text-sm font-bold cursor-pointer"
                  >
                    Manage Services &amp; Sales
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('offer')}
                    className="px-4 py-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-800 text-sm font-bold cursor-pointer"
                  >
                    Edit 1+1 Offer
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 text-sm font-bold cursor-pointer"
                  >
                    Upload Gallery Photos
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className="px-4 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-sm font-bold cursor-pointer"
                  >
                    View Enquiries ({enquiries.length})
                  </button>
                </div>
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5" />
                    Storage:{' '}
                    <strong className="text-[#081548]">
                      {storageMode === 'mysql' ? 'Hostinger MySQL' : 'Local Persistent Store'}
                    </strong>
                  </span>
                  <span>
                    Live Version: <strong className="tabular-nums text-[#081548]">v{published?.version || draft.version}</strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* B. HOMEPAGE DESIGN & CONTENT MANAGER */}
          {activeTab === 'home' && (
            <AdminHomepageManager
              draft={draft}
              mutateDraft={mutateDraft}
              onNotify={notify}
              onSaveDraft={handleSaveDraft}
              onPublishLive={handlePublishLive}
              onRestoreVersionDraft={(restored) => {
                setDraft(restored);
                setHasUnsaved(false);
              }}
              saving={saving}
              publishing={publishing}
            />
          )}

          {/* B2. OFFER BANNER & ADMISSION POPUP MANAGER */}
          {(activeTab === 'offerBanner' || activeTab === 'admissionPopup') && (
            <AdminOffersManager
              key={activeTab}
              initialSubTab={activeTab === 'admissionPopup' ? 'popup' : 'banner'}
              draft={draft}
              mutateDraft={mutateDraft}
              onNotify={notify}
              onSaveDraft={handleSaveDraft}
              onPublishLive={handlePublishLive}
              onRestoreVersionDraft={(restored) => {
                setDraft(restored);
                setHasUnsaved(false);
              }}
              saving={saving}
              publishing={publishing}
            />
          )}

          {/* C. NAVIGATION EDITOR */}
          {activeTab === 'navigation' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <Field label="Header Right Button Label">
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

              <div className="space-y-2.5">
                {draft.navigation.items
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((item, idx, arr) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50"
                    >
                      <input
                        className={`${inputCls} max-w-[200px]`}
                        value={item.label}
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
                      <input
                        className={`${inputCls} max-w-[180px] font-mono text-xs`}
                        value={item.href}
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
                      <div className="flex items-center gap-1 ml-auto">
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => {
                              const sorted = [...d.navigation.items].sort((a, b) => a.order - b.order);
                              const reordered = moveArrayItem(sorted, idx, idx - 1).map((n, i) => ({
                                ...n,
                                order: i + 1,
                              }));
                              return { ...d, navigation: { ...d.navigation, items: reordered } };
                            })
                          }
                          disabled={idx === 0}
                          className="p-2 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => {
                              const sorted = [...d.navigation.items].sort((a, b) => a.order - b.order);
                              const reordered = moveArrayItem(sorted, idx, idx + 1).map((n, i) => ({
                                ...n,
                                order: i + 1,
                              }));
                              return { ...d, navigation: { ...d.navigation, items: reordered } };
                            })
                          }
                          disabled={idx === arr.length - 1}
                          className="p-2 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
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
                          aria-label={item.visible ? 'Hide nav link' : 'Show nav link'}
                        >
                          {item.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* D. COURSE MANAGER */}
          {activeTab === 'courses' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Courses Section Title">
                    <input
                      className={inputCls}
                      value={draft.coursesSection.title}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          coursesSection: { ...d.coursesSection, title: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Courses Section Subtitle">
                    <input
                      className={inputCls}
                      value={draft.coursesSection.subtitle}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          coursesSection: { ...d.coursesSection, subtitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <div className="flex flex-wrap gap-1.5">
                    {['All', ...COURSE_CATEGORIES].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCourseFilter(cat)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                          courseFilter === cat
                            ? 'bg-[#081548] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCourse({
                        id: `course-${Date.now()}`,
                        name: '',
                        shortLabel: '',
                        category: 'Basic Courses',
                        description: '',
                        syllabus: ['Module 1'],
                        duration: 'Contact institute for batch schedule',
                        iconKey: 'Monitor',
                        gradientFrom: '#1d4ed8',
                        gradientTo: '#081548',
                        enabled: true,
                        order: draft.courses.length + 1,
                        featuredOnHome: false,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Course</span>
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Course</th>
                        <th className="px-4 py-3">Category</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {draft.courses
                        .slice()
                        .sort((a, b) => a.order - b.order)
                        .filter((c) => courseFilter === 'All' || c.category === courseFilter)
                        .map((course) => (
                          <tr key={course.id} className="hover:bg-slate-50/70">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <span
                                  className="w-8 h-8 rounded-lg shrink-0 shadow-xs"
                                  style={{
                                    background: `linear-gradient(135deg, ${course.gradientFrom}, ${course.gradientTo})`,
                                  }}
                                />
                                <div>
                                  <div className="font-bold text-[#081548]">
                                    {course.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500">
                                    {course.featuredOnHome ? 'Featured tile · ' : ''}
                                    {course.syllabus.length} topics
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-xs text-slate-600">
                              {course.category}
                            </td>
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() =>
                                  mutateDraft((d) => ({
                                    ...d,
                                    courses: d.courses.map((c) =>
                                      c.id === course.id ? { ...c, enabled: !c.enabled } : c
                                    ),
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                  course.enabled
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-600'
                                }`}
                              >
                                {course.enabled ? 'Enabled' : 'Disabled'}
                              </button>
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingCourse({ ...course })}
                                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#11329e] text-xs font-bold cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirmState({
                                      title: `Delete "${course.name}"?`,
                                      description: 'This removes the course from your draft. You can publish to update the live site.',
                                      confirmLabel: 'Delete Course',
                                      action: () => {
                                        mutateDraft((d) => ({
                                          ...d,
                                          courses: d.courses.filter((c) => c.id !== course.id),
                                        }));
                                        setConfirmState(null);
                                        notify('Course deleted from draft.');
                                      },
                                    })
                                  }
                                  className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                  aria-label={`Delete ${course.name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* D2. SERVICES & SALES MANAGER */}
          {activeTab === 'services' && (
            <AdminServicesManager
              draft={draft}
              mutateDraft={mutateDraft}
              onNotify={notify}
            />
          )}

          {/* E. ABOUT US EDITOR */}
          {activeTab === 'about' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <ToggleRow
                label="Show About Section"
                checked={draft.about.visible}
                onChange={(v) => mutateDraft((d) => ({ ...d, about: { ...d.about, visible: v } }))}
              />
              <Field label="Heading">
                <input
                  className={inputCls}
                  value={draft.about.title}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, about: { ...d.about, title: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Description Paragraphs (separate with blank line)">
                <textarea
                  rows={5}
                  className={inputCls}
                  value={draft.about.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      about: {
                        ...d.about,
                        paragraphs: e.target.value
                          .split(/\n\s*\n/)
                          .map((p) => p.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Checkmark Highlights (one per line)">
                <textarea
                  rows={4}
                  className={inputCls}
                  value={draft.about.highlights.join('\n')}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      about: {
                        ...d.about,
                        highlights: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                      },
                    }))
                  }
                />
              </Field>
              <Field label="Button Label">
                <input
                  className={inputCls}
                  value={draft.about.ctaLabel}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, about: { ...d.about, ctaLabel: e.target.value } }))
                  }
                />
              </Field>
              <ImageUploadField
                label="About Section Visual"
                value={draft.about.imageUrl}
                onChange={(url) =>
                  mutateDraft((d) => ({ ...d, about: { ...d.about, imageUrl: url } }))
                }
                onNotify={notify}
              />
            </div>
          )}

          {/* F. GALLERY MANAGER */}
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <ToggleRow
                  label="Show Gallery Section"
                  checked={draft.gallerySection.visible}
                  onChange={(v) =>
                    mutateDraft((d) => ({
                      ...d,
                      gallerySection: { ...d.gallerySection, visible: v },
                    }))
                  }
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Title">
                    <input
                      className={inputCls}
                      value={draft.gallerySection.title}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          gallerySection: { ...d.gallerySection, title: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Subtitle">
                    <input
                      className={inputCls}
                      value={draft.gallerySection.subtitle}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          gallerySection: { ...d.gallerySection, subtitle: e.target.value },
                        }))
                      }
                    />
                  </Field>
                  <Field label="Button Label">
                    <input
                      className={inputCls}
                      value={draft.gallerySection.buttonLabel}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          gallerySection: { ...d.gallerySection, buttonLabel: e.target.value },
                        }))
                      }
                    />
                  </Field>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next: GalleryItem = {
                      id: `gal-${Date.now()}`,
                      title: 'New Institute Photo',
                      caption: '',
                      category: 'Computer Lab',
                      imageUrl: '',
                      visible: true,
                      order: draft.gallery.length + 1,
                    };
                    mutateDraft((d) => ({ ...d, gallery: [next, ...d.gallery] }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Gallery Item</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.gallery.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3"
                  >
                    <ImageUploadField
                      label="Photo"
                      value={item.imageUrl}
                      onChange={(url) =>
                        mutateDraft((d) => ({
                          ...d,
                          gallery: d.gallery.map((g) =>
                            g.id === item.id ? { ...g, imageUrl: url } : g
                          ),
                        }))
                      }
                      onNotify={notify}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Title">
                        <input
                          className={inputCls}
                          value={item.title}
                          onChange={(e) =>
                            mutateDraft((d) => ({
                              ...d,
                              gallery: d.gallery.map((g) =>
                                g.id === item.id ? { ...g, title: e.target.value } : g
                              ),
                            }))
                          }
                        />
                      </Field>
                      <Field label="Category">
                        <input
                          className={inputCls}
                          value={item.category}
                          onChange={(e) =>
                            mutateDraft((d) => ({
                              ...d,
                              gallery: d.gallery.map((g) =>
                                g.id === item.id ? { ...g, category: e.target.value } : g
                              ),
                            }))
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Caption">
                      <input
                        className={inputCls}
                        value={item.caption}
                        onChange={(e) =>
                          mutateDraft((d) => ({
                            ...d,
                            gallery: d.gallery.map((g) =>
                              g.id === item.id ? { ...g, caption: e.target.value } : g
                            ),
                          }))
                        }
                      />
                    </Field>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((d) => ({
                            ...d,
                            gallery: d.gallery.map((g) =>
                              g.id === item.id ? { ...g, visible: !g.visible } : g
                            ),
                          }))
                        }
                        className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                          item.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {item.visible ? 'Visible' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmState({
                            title: 'Delete Gallery Photo?',
                            description: `Remove "${item.title}" from the gallery?`,
                            confirmLabel: 'Delete',
                            action: () => {
                              mutateDraft((d) => ({
                                ...d,
                                gallery: d.gallery.filter((g) => g.id !== item.id),
                              }));
                              setConfirmState(null);
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* G. SPECIAL 1+1 OFFER MANAGER */}
          {activeTab === 'offer' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="font-display font-bold text-lg text-[#081548]">
                    Special 1 + 1 Offer Manager
                  </h2>
                  <p className="text-xs text-slate-500">
                    When disabled or deleted, About Us and Our Features automatically expand with zero blank space.
                  </p>
                </div>
                {draft.offer.deleted ? (
                  <button
                    type="button"
                    onClick={() =>
                      mutateDraft((d) => ({
                        ...d,
                        offer: { ...cloneContent(defaultSiteContent.offer), enabled: true, deleted: false },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore Default 1+1 Offer</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmState({
                        title: 'Delete Special Offer?',
                        description:
                          'The offer section will be completely removed from the website and surrounding cards will automatically expand to fill the space.',
                        confirmLabel: 'Delete Offer',
                        action: () => {
                          mutateDraft((d) => ({
                            ...d,
                            offer: { ...d.offer, enabled: false, deleted: true },
                          }));
                          setConfirmState(null);
                          notify('Offer removed. Remember to Publish Live to update visitors.');
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Offer</span>
                  </button>
                )}
              </div>

              {!draft.offer.deleted && (
                <>
                  <ToggleRow
                    label="Enable Offer on Website"
                    description="Turn off to hide the offer card immediately without deleting its text."
                    checked={draft.offer.enabled}
                    onChange={(v) =>
                      mutateDraft((d) => ({ ...d, offer: { ...d.offer, enabled: v } }))
                    }
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Field label="Section Title">
                      <input
                        className={inputCls}
                        value={draft.offer.sectionTitle}
                        onChange={(e) =>
                          mutateDraft((d) => ({ ...d, offer: { ...d.offer, sectionTitle: e.target.value } }))
                        }
                      />
                    </Field>
                    <Field label="Offer Main Heading">
                      <input
                        className={inputCls}
                        value={draft.offer.offerHeading}
                        onChange={(e) =>
                          mutateDraft((d) => ({ ...d, offer: { ...d.offer, offerHeading: e.target.value } }))
                        }
                      />
                    </Field>
                    <Field label="Hindi / Secondary Tagline">
                      <input
                        className={inputCls}
                        value={draft.offer.hindiTagline}
                        onChange={(e) =>
                          mutateDraft((d) => ({ ...d, offer: { ...d.offer, hindiTagline: e.target.value } }))
                        }
                      />
                    </Field>
                    <Field label="Ribbon Text">
                      <input
                        className={inputCls}
                        value={draft.offer.ribbonText}
                        onChange={(e) =>
                          mutateDraft((d) => ({ ...d, offer: { ...d.offer, ribbonText: e.target.value } }))
                        }
                      />
                    </Field>
                    <Field label="Button Label">
                      <input
                        className={inputCls}
                        value={draft.offer.buttonLabel}
                        onChange={(e) =>
                          mutateDraft((d) => ({ ...d, offer: { ...d.offer, buttonLabel: e.target.value } }))
                        }
                      />
                    </Field>
                    <div className="grid grid-cols-2 gap-2">
                      <Field label="Gradient Start">
                        <input
                          type="color"
                          className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                          value={draft.offer.gradientFrom}
                          onChange={(e) =>
                            mutateDraft((d) => ({ ...d, offer: { ...d.offer, gradientFrom: e.target.value } }))
                          }
                        />
                      </Field>
                      <Field label="Gradient End">
                        <input
                          type="color"
                          className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                          value={draft.offer.gradientTo}
                          onChange={(e) =>
                            mutateDraft((d) => ({ ...d, offer: { ...d.offer, gradientTo: e.target.value } }))
                          }
                        />
                      </Field>
                    </div>
                  </div>
                  <Field label="Offer Description">
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={draft.offer.description}
                      onChange={(e) =>
                        mutateDraft((d) => ({ ...d, offer: { ...d.offer, description: e.target.value } }))
                      }
                    />
                  </Field>
                  <Field label="Pre-filled WhatsApp Message">
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={draft.offer.whatsappMessage}
                      onChange={(e) =>
                        mutateDraft((d) => ({ ...d, offer: { ...d.offer, whatsappMessage: e.target.value } }))
                      }
                    />
                  </Field>
                  <ImageUploadField
                    label="Optional Custom Offer Banner Image (replaces stylized graphic card)"
                    value={draft.offer.bannerImageUrl || ''}
                    onChange={(url) =>
                      mutateDraft((d) => ({ ...d, offer: { ...d.offer, bannerImageUrl: url } }))
                    }
                    onNotify={notify}
                  />
                </>
              )}
            </div>
          )}

          {/* H. FEATURES MANAGER */}
          {activeTab === 'features' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <ToggleRow
                  label="Show Features Section"
                  checked={draft.featuresSection.visible}
                  onChange={(v) =>
                    mutateDraft((d) => ({
                      ...d,
                      featuresSection: { ...d.featuresSection, visible: v },
                    }))
                  }
                />
                <button
                  type="button"
                  onClick={() => {
                    const next: FeatureItem = {
                      id: `feat-${Date.now()}`,
                      title: 'New Feature',
                      description: '',
                      iconKey: 'Star',
                      enabled: true,
                      order: draft.features.length + 1,
                    };
                    mutateDraft((d) => ({ ...d, features: [...d.features, next] }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Feature</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Field label="Section Title">
                  <input
                    className={inputCls}
                    value={draft.featuresSection.title}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        featuresSection: { ...d.featuresSection, title: e.target.value },
                      }))
                    }
                  />
                </Field>
                <Field label="Section Subtitle">
                  <input
                    className={inputCls}
                    value={draft.featuresSection.subtitle || ''}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        featuresSection: { ...d.featuresSection, subtitle: e.target.value },
                      }))
                    }
                  />
                </Field>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {draft.features
                  .slice()
                  .sort((a, b) => a.order - b.order)
                  .map((feat, idx, arr) => (
                  <div
                    key={feat.id}
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5"
                  >
                    <div className="flex gap-2">
                      <input
                        className={inputCls}
                        value={feat.title}
                        onChange={(e) =>
                          mutateDraft((d) => ({
                            ...d,
                            features: d.features.map((f) =>
                              f.id === feat.id ? { ...f, title: e.target.value } : f
                            ),
                          }))
                        }
                      />
                      <select
                        className={`${inputCls} max-w-[130px]`}
                        value={feat.iconKey}
                        onChange={(e) =>
                          mutateDraft((d) => ({
                            ...d,
                            features: d.features.map((f) =>
                              f.id === feat.id ? { ...f, iconKey: e.target.value } : f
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
                      placeholder="Short feature description..."
                      className={inputCls}
                      value={feat.description}
                      onChange={(e) =>
                        mutateDraft((d) => ({
                          ...d,
                          features: d.features.map((f) =>
                            f.id === feat.id ? { ...f, description: e.target.value } : f
                          ),
                        }))
                      }
                    />
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => ({
                              ...d,
                              features: d.features.map((f) =>
                                f.id === feat.id ? { ...f, enabled: !f.enabled } : f
                              ),
                            }))
                          }
                          className={`text-xs font-bold px-2.5 py-1 rounded-lg cursor-pointer ${
                            feat.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {feat.enabled ? 'Enabled' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            mutateDraft((d) => ({
                              ...d,
                              features: moveArrayItem(arr, idx, idx - 1).map((f, i) => ({
                                ...f,
                                order: i + 1,
                              })),
                            }))
                          }
                          className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                          aria-label="Move feature up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === arr.length - 1}
                          onClick={() =>
                            mutateDraft((d) => ({
                              ...d,
                              features: moveArrayItem(arr, idx, idx + 1).map((f, i) => ({
                                ...f,
                                order: i + 1,
                              })),
                            }))
                          }
                          className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30 cursor-pointer"
                          aria-label="Move feature down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          mutateDraft((d) => ({
                            ...d,
                            features: d.features.filter((f) => f.id !== feat.id),
                          }))
                        }
                        className="text-red-600 hover:underline text-xs font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* I. TESTIMONIALS MANAGER */}
          {activeTab === 'testimonials' && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <ToggleRow
                  label="Show Testimonials Section"
                  checked={draft.testimonialsSection.visible}
                  onChange={(v) =>
                    mutateDraft((d) => ({
                      ...d,
                      testimonialsSection: { ...d.testimonialsSection, visible: v },
                    }))
                  }
                />
                <ToggleRow
                  label="Auto-Rotate Slider"
                  checked={draft.testimonialsSection.autoRotate}
                  onChange={(v) =>
                    mutateDraft((d) => ({
                      ...d,
                      testimonialsSection: { ...d.testimonialsSection, autoRotate: v },
                    }))
                  }
                />
                <button
                  type="button"
                  onClick={() => {
                    const next: TestimonialItem = {
                      id: `test-${Date.now()}`,
                      studentName: '',
                      courseName: '',
                      quote: '',
                      rating: 5,
                      visible: true,
                      order: draft.testimonials.length + 1,
                    };
                    mutateDraft((d) => ({ ...d, testimonials: [next, ...d.testimonials] }));
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Real Student Review</span>
                </button>
              </div>

              {draft.testimonials.length === 0 ? (
                <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                  No student reviews added yet. Add verified reviews from your students above.
                </div>
              ) : (
                <div className="space-y-3">
                  {draft.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <Field label="Student Name">
                          <input
                            className={inputCls}
                            value={t.studentName}
                            onChange={(e) =>
                              mutateDraft((d) => ({
                                ...d,
                                testimonials: d.testimonials.map((x) =>
                                  x.id === t.id ? { ...x, studentName: e.target.value } : x
                                ),
                              }))
                            }
                          />
                        </Field>
                        <Field label="Course Name">
                          <input
                            className={inputCls}
                            value={t.courseName}
                            onChange={(e) =>
                              mutateDraft((d) => ({
                                ...d,
                                testimonials: d.testimonials.map((x) =>
                                  x.id === t.id ? { ...x, courseName: e.target.value } : x
                                ),
                              }))
                            }
                          />
                        </Field>
                        <Field label="Rating (1–5)">
                          <select
                            className={inputCls}
                            value={t.rating}
                            onChange={(e) =>
                              mutateDraft((d) => ({
                                ...d,
                                testimonials: d.testimonials.map((x) =>
                                  x.id === t.id ? { ...x, rating: Number(e.target.value) } : x
                                ),
                              }))
                            }
                          >
                            {[5, 4, 3, 2, 1].map((r) => (
                              <option key={r} value={r}>
                                {r} Stars
                              </option>
                            ))}
                          </select>
                        </Field>
                      </div>
                      <Field label="Review Quote">
                        <textarea
                          rows={2}
                          className={inputCls}
                          value={t.quote}
                          onChange={(e) =>
                            mutateDraft((d) => ({
                              ...d,
                              testimonials: d.testimonials.map((x) =>
                                x.id === t.id ? { ...x, quote: e.target.value } : x
                              ),
                            }))
                          }
                        />
                      </Field>
                      <ImageUploadField
                        label="Optional Student Photo"
                        value={t.photoUrl || ''}
                        onChange={(url) =>
                          mutateDraft((d) => ({
                            ...d,
                            testimonials: d.testimonials.map((x) =>
                              x.id === t.id ? { ...x, photoUrl: url } : x
                            ),
                          }))
                        }
                        onNotify={notify}
                      />
                      <div className="flex justify-between pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => ({
                              ...d,
                              testimonials: d.testimonials.map((x) =>
                                x.id === t.id ? { ...x, visible: !x.visible } : x
                              ),
                            }))
                          }
                          className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                            t.visible ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {t.visible ? 'Visible' : 'Hidden'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            mutateDraft((d) => ({
                              ...d,
                              testimonials: d.testimonials.filter((x) => x.id !== t.id),
                            }))
                          }
                          className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                        >
                          Delete Review
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* J. CONTACT INFORMATION EDITOR */}
          {activeTab === 'contact' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Institute Name">
                  <input
                    className={inputCls}
                    value={draft.contact.instituteName}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, instituteName: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Institute Subtitle">
                  <input
                    className={inputCls}
                    value={draft.contact.subtitle}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, subtitle: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Phone Number (updates ALL Call buttons)">
                  <input
                    className={inputCls}
                    value={draft.contact.phone}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, phone: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="WhatsApp Number with Country Code (e.g. 919175547890)">
                  <input
                    className={inputCls}
                    value={draft.contact.whatsappNumber}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, whatsappNumber: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Timings">
                  <input
                    className={inputCls}
                    value={draft.contact.timings}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, timings: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    className={inputCls}
                    value={draft.contact.email}
                    onChange={(e) =>
                      mutateDraft((d) => ({ ...d, contact: { ...d.contact, email: e.target.value } }))
                    }
                  />
                </Field>
              </div>
              <Field label="Full Address">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.contact.address}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, contact: { ...d.contact, address: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Compact Address (Header / Footer bar)">
                <input
                  className={inputCls}
                  value={draft.contact.addressShort}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, contact: { ...d.contact, addressShort: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Default WhatsApp Pre-filled Enquiry Message">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.contact.whatsappDefaultMessage}
                  onChange={(e) =>
                    mutateDraft((d) => ({
                      ...d,
                      contact: { ...d.contact, whatsappDefaultMessage: e.target.value },
                    }))
                  }
                />
              </Field>
              <Field label="Google Maps Directions URL">
                <input
                  className={inputCls}
                  value={draft.contact.googleMapsUrl}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, contact: { ...d.contact, googleMapsUrl: e.target.value } }))
                  }
                />
              </Field>
              <ImageUploadField
                label="Institute Logo Emblem"
                value={draft.contact.logoUrl}
                onChange={(url) =>
                  mutateDraft((d) => ({ ...d, contact: { ...d.contact, logoUrl: url } }))
                }
                onNotify={notify}
              />
            </div>
          )}

          {/* ENQUIRIES INBOX */}
          {activeTab === 'enquiries' && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-display font-bold text-lg text-[#081548]">
                  Admission Enquiries ({enquiries.length})
                </h2>
                <button
                  type="button"
                  onClick={() => void loadAdminData()}
                  className="text-xs font-bold text-[#1d4ed8] hover:underline cursor-pointer"
                >
                  Refresh
                </button>
              </div>
              {enquiries.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No student enquiries submitted yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600">
                      <tr>
                        <th className="px-4 py-3">Student</th>
                        <th className="px-4 py-3">Course</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {enquiries.map((enq) => (
                        <tr key={enq.id}>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#081548]">{enq.studentName}</div>
                            <div className="text-xs text-slate-500 tabular-nums">{enq.mobileNumber}</div>
                            {enq.message && (
                              <div className="text-xs text-slate-600 mt-1 max-w-md">{enq.message}</div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                            {enq.courseName}
                            <div className="text-[11px] font-normal text-slate-400 mt-0.5 tabular-nums">
                              {new Date(enq.createdAt).toLocaleString()}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={enq.status}
                              onChange={async (e) => {
                                const status = e.target.value as AdmissionEnquiry['status'];
                                const res = await fetch('/api/enquiries', {
                                  method: 'PATCH',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'X-Requested-With': 'KlikCMS',
                                  },
                                  body: JSON.stringify({ id: enq.id, status }),
                                });
                                if (res.ok) {
                                  setEnquiries((prev) =>
                                    prev.map((x) => (x.id === enq.id ? { ...x, status } : x))
                                  );
                                  notify('Enquiry status updated.');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="enrolled">Enrolled</option>
                              <option value="closed">Closed</option>
                            </select>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(`/api/enquiries?id=${encodeURIComponent(enq.id)}`, {
                                  method: 'DELETE',
                                  headers: { 'X-Requested-With': 'KlikCMS' },
                                });
                                if (res.ok) {
                                  setEnquiries((prev) => prev.filter((x) => x.id !== enq.id));
                                  notify('Enquiry deleted.');
                                }
                              }}
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* K. FOOTER EDITOR */}
          {activeTab === 'footer' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <Field label="Footer Tagline">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.footer.tagline}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, footer: { ...d.footer, tagline: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Copyright Text">
                <input
                  className={inputCls}
                  value={draft.footer.copyrightText}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, footer: { ...d.footer, copyrightText: e.target.value } }))
                  }
                />
              </Field>
              <ToggleRow
                label="Show Quick Links"
                checked={draft.footer.showQuickLinks}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, footer: { ...d.footer, showQuickLinks: v } }))
                }
              />
              <ToggleRow
                label="Show Social Icons"
                checked={draft.footer.showSocialLinks}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, footer: { ...d.footer, showSocialLinks: v } }))
                }
              />
              <ToggleRow
                label="Show Admin Login Link in Footer"
                checked={draft.footer.showAdminLink}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, footer: { ...d.footer, showAdminLink: v } }))
                }
              />
            </div>
          )}

          {/* L. THEME & ANIMATION SETTINGS */}
          {activeTab === 'theme' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#1d4ed8]" />
                <h2 className="font-display font-bold text-lg text-[#081548]">
                  Animation, Shine & Visual Controls
                </h2>
              </div>
              <ToggleRow
                label="Enable Global Animations"
                description="Scroll reveals, entrances, and gentle float effects."
                checked={draft.theme.animationsEnabled}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, theme: { ...d.theme, animationsEnabled: v } }))
                }
              />
              <ToggleRow
                label="Enable Shine Sweep Effects"
                description="Moving light reflection on hero CTA, offer card, and course tiles."
                checked={draft.theme.shineEffectsEnabled}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, theme: { ...d.theme, shineEffectsEnabled: v } }))
                }
              />
              <ToggleRow
                label="Enable Animated Background Effects"
                description="Subtle gradient motion and drifting technology grid lines."
                checked={draft.theme.backgroundEffectsEnabled}
                onChange={(v) =>
                  mutateDraft((d) => ({
                    ...d,
                    theme: { ...d.theme, backgroundEffectsEnabled: v },
                  }))
                }
              />
              <ToggleRow
                label="Enable Card Hover Lift Effects"
                description="Smooth elevation when hovering desktop course and feature cards."
                checked={draft.theme.hoverEffectsEnabled}
                onChange={(v) =>
                  mutateDraft((d) => ({ ...d, theme: { ...d.theme, hoverEffectsEnabled: v } }))
                }
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <Field label="Animation Intensity">
                  <select
                    className={inputCls}
                    value={draft.theme.animationIntensity}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        theme: {
                          ...d.theme,
                          animationIntensity: e.target.value as 'low' | 'medium' | 'high',
                        },
                      }))
                    }
                  >
                    <option value="low">Low (Subtle)</option>
                    <option value="medium">Medium (Balanced)</option>
                    <option value="high">High (Dynamic)</option>
                  </select>
                </Field>
                <Field label="Transition Speed">
                  <select
                    className={inputCls}
                    value={draft.theme.transitionSpeed}
                    onChange={(e) =>
                      mutateDraft((d) => ({
                        ...d,
                        theme: {
                          ...d.theme,
                          transitionSpeed: e.target.value as 'fast' | 'normal' | 'smooth',
                        },
                      }))
                    }
                  >
                    <option value="fast">Fast</option>
                    <option value="normal">Normal</option>
                    <option value="smooth">Smooth</option>
                  </select>
                </Field>
              </div>
              <div className="pt-2">
                <Link
                  href="/?preview=1"
                  target="_blank"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#11329e] text-xs font-bold"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview Animation Settings on Website</span>
                </Link>
              </div>
            </div>
          )}

          {/* M. SEO SETTINGS */}
          {activeTab === 'seo' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <Field label="Page Title">
                <input
                  className={inputCls}
                  value={draft.seo.title}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, seo: { ...d.seo, title: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Meta Description">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.seo.description}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, seo: { ...d.seo, description: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Keywords (comma separated)">
                <input
                  className={inputCls}
                  value={draft.seo.keywords}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, seo: { ...d.seo, keywords: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Social Share (OG) Title">
                <input
                  className={inputCls}
                  value={draft.seo.ogTitle}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, seo: { ...d.seo, ogTitle: e.target.value } }))
                  }
                />
              </Field>
              <Field label="Social Share (OG) Description">
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.seo.ogDescription}
                  onChange={(e) =>
                    mutateDraft((d) => ({ ...d, seo: { ...d.seo, ogDescription: e.target.value } }))
                  }
                />
              </Field>
            </div>
          )}

          {/* N. MEDIA LIBRARY */}
          {activeTab === 'media' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-bold text-lg text-[#081548]">
                  Media Library ({mediaAssets.length})
                </h2>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1d4ed8] text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="sr-only"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append('file', file);
                      const res = await fetch('/api/admin/media', {
                        method: 'POST',
                        headers: { 'X-Requested-With': 'KlikCMS' },
                        body: fd,
                      });
                      const data = (await res.json()) as {
                        ok?: boolean;
                        asset?: MediaAsset;
                        error?: string;
                      };
                      if (res.ok && data.asset) {
                        setMediaAssets((prev) => [data.asset!, ...prev]);
                        notify('Image uploaded to Media Library.');
                      } else {
                        notify(data.error || 'Upload failed.', 'error');
                      }
                      e.target.value = '';
                    }}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {mediaAssets.map((asset) => (
                  <div
                    key={asset.url}
                    className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50"
                  >
                    <div className="aspect-[4/3] bg-slate-200 overflow-hidden">
                      <SafeImage
                        src={asset.url}
                        alt={asset.filename}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-2.5 space-y-1.5">
                      <div className="text-[11px] font-semibold text-[#081548] truncate">
                        {asset.filename}
                      </div>
                      <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500">
                        <span>{asset.source}</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(asset.url);
                              notify('Image URL copied.');
                            }}
                            className="font-bold text-[#1d4ed8] hover:underline cursor-pointer"
                          >
                            Copy URL
                          </button>
                          {asset.source === 'upload' && (
                            <button
                              type="button"
                              onClick={async () => {
                                const res = await fetch(
                                  `/api/admin/media?filename=${encodeURIComponent(asset.filename)}`,
                                  {
                                    method: 'DELETE',
                                    headers: { 'X-Requested-With': 'KlikCMS' },
                                  }
                                );
                                if (res.ok) {
                                  setMediaAssets((prev) =>
                                    prev.filter((x) => x.url !== asset.url)
                                  );
                                  notify('Uploaded image removed.');
                                }
                              }}
                              className="font-bold text-red-600 hover:underline cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* O. BACKUP & RESTORE */}
          {activeTab === 'backup' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <h2 className="font-display font-bold text-lg text-[#081548]">
                Website Backup & Restore
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">
                Download a complete JSON snapshot of your draft, published content, courses, offer, gallery metadata, and theme settings before major updates.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href="/api/admin/backup"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#081548] hover:bg-[#11329e] text-white text-sm font-bold"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Full Backup (.json)</span>
                </a>
                <label className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#081548] text-sm font-bold cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>Restore from Backup File</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleBackupImport}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          )}

          {/* P. SECURITY SETTINGS */}
          {activeTab === 'security' && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 max-w-xl">
              <div>
                <h2 className="font-display font-bold text-lg text-[#081548]">
                  Admin Security Settings
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Signed in as <strong>{username}</strong> · Credential source:{' '}
                  <strong>{credentialSource}</strong>
                </p>
              </div>

              {credentialSource === 'env' ? (
                <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-xs text-blue-900 leading-relaxed">
                  Your admin password is managed securely via the{' '}
                  <code>ADMIN_PASSWORD</code> environment variable on the server.
                  Update it in your Hostinger panel or Settings → Secrets and restart the server.
                </div>
              ) : (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPasswordBusy(true);
                    try {
                      const res = await fetch('/api/auth/password', {
                        method: 'POST',
                        headers: {
                          'Content-Type': 'application/json',
                          'X-Requested-With': 'KlikCMS',
                        },
                        body: JSON.stringify({ currentPassword, newPassword }),
                      });
                      const data = (await res.json()) as { ok?: boolean; error?: string };
                      if (!res.ok || !data.ok) {
                        notify(data.error || 'Could not update password.', 'error');
                      } else {
                        setCurrentPassword('');
                        setNewPassword('');
                        notify('Admin password updated successfully.');
                      }
                    } finally {
                      setPasswordBusy(false);
                    }
                  }}
                  className="space-y-4"
                >
                  <Field label="Current Password">
                    <input
                      type="password"
                      required
                      className={inputCls}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                  </Field>
                  <Field label="New Password (min 8 characters)">
                    <input
                      type="password"
                      required
                      minLength={8}
                      className={inputCls}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </Field>
                  <button
                    type="submit"
                    disabled={passwordBusy}
                    className="px-5 py-2.5 rounded-xl bg-[#081548] hover:bg-[#11329e] text-white text-sm font-bold disabled:opacity-60 cursor-pointer"
                  >
                    {passwordBusy ? 'Updating...' : 'Change Password'}
                  </button>
                </form>
              )}

              <div className="pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                <div>• Passwords are salted and hashed server-side using Node.js scrypt.</div>
                <div>• Login attempts are rate-limited (5 failed attempts / 15 min per IP).</div>
                <div>• Sessions use HTTP-only signed cookies with origin verification.</div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Course Editor Modal */}
      {editingCourse && (
        <div
          className="fixed inset-0 z-[90] bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#081548] text-white flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">
                {draft.courses.some((c) => c.id === editingCourse.id)
                  ? 'Edit Course'
                  : 'Add New Course'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full Course Name">
                  <input
                    className={inputCls}
                    value={editingCourse.name}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, name: e.target.value })
                    }
                  />
                </Field>
                <Field label="Tile Short Label">
                  <input
                    className={inputCls}
                    value={editingCourse.shortLabel}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, shortLabel: e.target.value })
                    }
                  />
                </Field>
                <Field label="Optional Tile Sub-label (e.g. 2D & 3D)">
                  <input
                    className={inputCls}
                    value={editingCourse.subLabel || ''}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, subLabel: e.target.value })
                    }
                  />
                </Field>
                <Field label="Category">
                  <select
                    className={inputCls}
                    value={editingCourse.category}
                    onChange={(e) =>
                      setEditingCourse({
                        ...editingCourse,
                        category: e.target.value as CourseCategory,
                      })
                    }
                  >
                    {COURSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Duration / Schedule Note">
                  <input
                    className={inputCls}
                    value={editingCourse.duration}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, duration: e.target.value })
                    }
                  />
                </Field>
                <Field label="Icon">
                  <select
                    className={inputCls}
                    value={editingCourse.iconKey}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, iconKey: e.target.value })
                    }
                  >
                    {ICON_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Tile Color Start">
                  <input
                    type="color"
                    className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                    value={editingCourse.gradientFrom}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, gradientFrom: e.target.value })
                    }
                  />
                </Field>
                <Field label="Tile Color End">
                  <input
                    type="color"
                    className="w-full h-10 rounded-lg border border-slate-200 cursor-pointer"
                    value={editingCourse.gradientTo}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, gradientTo: e.target.value })
                    }
                  />
                </Field>
              </div>
              <Field label="Course Description">
                <textarea
                  rows={3}
                  className={inputCls}
                  value={editingCourse.description}
                  onChange={(e) =>
                    setEditingCourse({ ...editingCourse, description: e.target.value })
                  }
                />
              </Field>
              <Field label="Syllabus Topics (one per line)">
                <textarea
                  rows={4}
                  className={inputCls}
                  value={editingCourse.syllabus.join('\n')}
                  onChange={(e) =>
                    setEditingCourse({
                      ...editingCourse,
                      syllabus: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                    })
                  }
                />
              </Field>
              <ImageUploadField
                label="Optional Course Image (replaces icon)"
                value={editingCourse.imageUrl || ''}
                onChange={(url) => setEditingCourse({ ...editingCourse, imageUrl: url })}
                onNotify={notify}
              />
              <ToggleRow
                label="Featured in Home Top 10 Row"
                checked={editingCourse.featuredOnHome}
                onChange={(v) => setEditingCourse({ ...editingCourse, featuredOnHome: v })}
              />
              <ToggleRow
                label="Course Enabled"
                checked={editingCourse.enabled}
                onChange={(v) => setEditingCourse({ ...editingCourse, enabled: v })}
              />
            </div>
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCourse(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!editingCourse.name.trim()) {
                    notify('Enter a course name.', 'error');
                    return;
                  }
                  const normalized: CourseItem = {
                    ...editingCourse,
                    shortLabel: editingCourse.shortLabel.trim() || editingCourse.name.trim(),
                  };
                  mutateDraft((d) => {
                    const exists = d.courses.some((c) => c.id === normalized.id);
                    return {
                      ...d,
                      courses: exists
                        ? d.courses.map((c) => (c.id === normalized.id ? normalized : c))
                        : [...d.courses, normalized],
                    };
                  });
                  setEditingCourse(null);
                  notify('Course saved to draft. Click Save Draft / Publish Live.');
                }}
                className="px-5 py-2 rounded-xl bg-[#1d4ed8] text-white text-sm font-bold cursor-pointer"
              >
                Save Course
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        description={confirmState?.description || ''}
        confirmLabel={confirmState?.confirmLabel || 'Confirm'}
        onCancel={() => setConfirmState(null)}
        onConfirm={() => confirmState?.action()}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-[110] flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl text-sm font-semibold text-white ${
            toast.type === 'error' ? 'bg-red-600' : 'bg-[#081548]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-[#ffd426] shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
