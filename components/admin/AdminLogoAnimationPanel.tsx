'use client';

import { Sparkles } from 'lucide-react';
import type { LogoAnimationConfig, LogoAnimationType, SiteContent } from '@/lib/cms-types';
import { AnimatedBrandLogo } from '@/components/ui/AnimatedBrandLogo';
import { Field, inputCls, ToggleRow } from './AdminUiPrimitives';

interface AdminLogoAnimationPanelProps {
  draft: SiteContent;
  mutateDraft: (updater: (prev: SiteContent) => SiteContent) => void;
}

const DEFAULT_CFG: LogoAnimationConfig = {
  enabled: true,
  shineEnabled: true,
  animationType: 'glow-ring',
  speed: 'normal',
  glowColor: '#38bdf8',
  borderColor: '#1d4ed8',
  borderWidth: 2,
  sizeScale: 'normal',
  shape: 'circle',
};

export function AdminLogoAnimationPanel({
  draft,
  mutateDraft,
}: AdminLogoAnimationPanelProps) {
  const cfg: LogoAnimationConfig = {
    ...DEFAULT_CFG,
    ...(draft.theme?.logoAnimation || {}),
  };

  const update = (patch: Partial<LogoAnimationConfig>) => {
    mutateDraft((d) => ({
      ...d,
      theme: {
        ...d.theme,
        logoAnimation: {
          ...DEFAULT_CFG,
          ...(d.theme?.logoAnimation || {}),
          ...patch,
        },
      },
    }));
  };

  return (
    <div className="rounded-2xl border border-blue-200/80 bg-[#f6f9ff] p-4 sm:p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#1d4ed8]" />
          <div>
            <h3 className="font-display font-bold text-sm sm:text-base text-[#081548]">
              Logo Animation, Glow &amp; Shine Controls
            </h3>
            <p className="text-xs text-slate-600">
              Customize how your website logo animates, glows, and shines across Desktop &amp; Mobile.
            </p>
          </div>
        </div>

        {/* Live Header Lockup Preview */}
        <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white border border-slate-200 shadow-sm shrink-0">
          <AnimatedBrandLogo content={draft} size="preview" overrideConfig={cfg} />
          <div className="min-w-0">
            <div className="font-display font-extrabold uppercase text-sm text-[#081548] leading-none">
              {draft.contact.instituteName.replace(/\bClasses\b/gi, '').trim()}
            </div>
            <div className="text-[10px] font-semibold text-[#1d4ed8] mt-1">
              Live Logo Preview
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-blue-100">
        <ToggleRow
          label="Enable Logo Animation"
          description="Turn all logo motion & glow effects ON/OFF."
          checked={cfg.enabled}
          onChange={(v) => update({ enabled: v })}
        />
        <ToggleRow
          label="Enable Glossy Shine Sweep"
          description="Smooth diagonal light shine across the logo."
          checked={cfg.shineEnabled}
          onChange={(v) => update({ shineEnabled: v })}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Field label="Animation Style">
          <select
            className={inputCls}
            value={cfg.animationType}
            onChange={(e) => update({ animationType: e.target.value as LogoAnimationType })}
          >
            <option value="glow-ring">Neon Glow Pulse Ring</option>
            <option value="pulse">Soft Zoom Pulse</option>
            <option value="float">Gentle Float</option>
            <option value="bounce-soft">Soft Bounce</option>
            <option value="spin-slow">Slow Rotate</option>
            <option value="none">No Movement (Static)</option>
          </select>
        </Field>

        <Field label="Animation Speed">
          <select
            className={inputCls}
            value={cfg.speed}
            onChange={(e) => update({ speed: e.target.value as LogoAnimationConfig['speed'] })}
          >
            <option value="slow">Slow (Calm)</option>
            <option value="normal">Normal (Balanced)</option>
            <option value="fast">Fast (Energetic)</option>
          </select>
        </Field>

        <Field label="Logo Shape">
          <select
            className={inputCls}
            value={cfg.shape}
            onChange={(e) => update({ shape: e.target.value as LogoAnimationConfig['shape'] })}
          >
            <option value="circle">Circle</option>
            <option value="rounded-xl">Rounded Square</option>
            <option value="square">Sharp Square</option>
          </select>
        </Field>

        <Field label="Logo Size">
          <select
            className={inputCls}
            value={cfg.sizeScale}
            onChange={(e) =>
              update({ sizeScale: e.target.value as LogoAnimationConfig['sizeScale'] })
            }
          >
            <option value="compact">Compact</option>
            <option value="normal">Normal</option>
            <option value="large">Large</option>
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Field label="Glow / Shine Color">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={cfg.glowColor}
              onChange={(e) => update({ glowColor: e.target.value })}
              className="w-11 h-10 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5 shrink-0"
            />
            <input
              className={`${inputCls} font-mono text-xs`}
              value={cfg.glowColor}
              onChange={(e) => update({ glowColor: e.target.value })}
            />
          </div>
        </Field>

        <Field label="Border Color">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={cfg.borderColor}
              onChange={(e) => update({ borderColor: e.target.value })}
              className="w-11 h-10 rounded-lg border border-slate-300 bg-white cursor-pointer p-0.5 shrink-0"
            />
            <input
              className={`${inputCls} font-mono text-xs`}
              value={cfg.borderColor}
              onChange={(e) => update({ borderColor: e.target.value })}
            />
          </div>
        </Field>

        <Field label={`Border Thickness (${cfg.borderWidth}px)`}>
          <input
            type="range"
            min={0}
            max={6}
            step={1}
            value={cfg.borderWidth}
            onChange={(e) => update({ borderWidth: Number(e.target.value) })}
            className="w-full mt-2 accent-[#1d4ed8] cursor-pointer"
          />
        </Field>
      </div>
    </div>
  );
}
