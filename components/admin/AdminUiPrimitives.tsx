'use client';

import { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-bold text-[#081548] mb-1.5">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

export const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1d4ed8]/25 focus:border-[#1d4ed8]';

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5 border-b border-slate-100 last:border-0">
      <div>
        <div className="text-sm font-semibold text-[#081548]">{label}</div>
        {description && (
          <div className="text-xs text-slate-500">{description}</div>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0 ${
          checked ? 'bg-[#1d4ed8]' : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function ImageUploadField({
  label,
  value,
  onChange,
  onNotify,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}) {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: { 'X-Requested-With': 'KlikCMS' },
        body: fd,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: { url: string };
        error?: string;
      };
      if (!res.ok || !data.ok || !data.asset) {
        onNotify(data.error || 'Upload failed', 'error');
      } else {
        onChange(data.asset.url);
        onNotify('Image uploaded successfully.', 'success');
      }
    } catch {
      onNotify('Upload failed due to a network error.', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <Field
      label={label}
      hint="Upload a JPG/PNG/WebP/GIF file OR paste any public image URL (https://... or /uploads/...). Click Publish Live to update all visitors."
    >
      <div className="flex flex-col sm:flex-row gap-3 items-start">
        {value ? (
          <div className="w-20 h-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 relative group">
            <SafeImage
              src={value}
              alt={label}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear image"
              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : null}

        <div className="flex-1 w-full space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder="Paste public URL (https://...) or /uploads/image.png"
            className={inputCls}
          />
          <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-[#081548] cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Image (JPG/PNG/WebP)'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFile}
              disabled={uploading}
              className="sr-only"
            />
          </label>
        </div>
      </div>
    </Field>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <h3 className="font-display font-bold text-lg text-[#081548]">{title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{description}</p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-sm font-semibold text-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-sm font-bold text-white cursor-pointer"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
