import React from 'react';
import { UI_COPY } from '../data/uiCopy';
import { Locale } from '../utils/portfolioLogic';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

interface SiteLoaderProps {
  loaded: number;
  total: number;
  locale: Locale;
}

export const SiteLoader: React.FC<SiteLoaderProps> = ({ loaded, total, locale }) => {
  const copy = UI_COPY[locale].loader;
  const safeTotal = Math.max(1, total);
  const percent = Math.round((Math.min(loaded, safeTotal) / safeTotal) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="site-loader"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#F4F7F5] dark:bg-[#070C0A] px-5"
    >
      <div className="relative w-full max-w-sm border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 p-6 shadow-xl">
        <CornerNodes variant="mint-iris" />
        <div className="relative z-10 flex items-center gap-2">
          <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
          <span className="font-mono-code text-[11px] text-[#147D5B] dark:text-[#6CE6BC]">
            {copy.hint} · {Math.min(loaded, total)}/{total}
          </span>
        </div>
        <p className="relative z-10 mt-3 font-serif-editorial text-lg font-semibold leading-tight tracking-[-0.02em]">
          {copy.label}
        </p>
        <p
          aria-hidden="true"
          className="loader-glyphs relative z-10 mt-4 font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]"
        >
          · : + * ✿ * + : · : + * ✿ * + : ·
        </p>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.min(loaded, total)}
          className="relative z-10 mt-4 h-1.5 overflow-hidden bg-[#101915]/12 dark:bg-[#ECF4EF]/12"
        >
          <div
            className="h-full bg-gradient-to-r from-[#58D5A7] via-[#6CE6BC] to-[#C5AEFF] transition-[width] duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
