import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { UI_COPY } from '../data/uiCopy';
import { Locale, normalizeLocale } from '../utils/portfolioLogic';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

const ASCII_ERROR_SCENE = String.raw`             .                  :                  .                  :
        .   :+*:.          .  .+*#*:.         .  .:*#*:.         .  +*.   .
      .+*#*:...:#*:.     .+*#*:...:#*:.    .+*#*:...:#*:.    .+*#*:...:#*:.
     .*#*:   .   :#*.    *#*:   .   :#*    *#*:   .   :#*    *#*:   .   :#*
      :*#*:.   .:#*:      :*#*:.   .:#*:     :*#*:.   .:#*:    :*#*:.   .:#
        .:+*#**#*:          .:+*#**#*:         .:+*#**#*:        .:+*#**#*:
    ~ /|\ /|\ /|\ /|\ ~ ~ /|\ /|\ /|\ /|\ ~ ~ /|\ /|\ /|\ /|\ ~ ~ /|\ /|\ /|
  ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~`;

export const NotFoundPage: React.FC = () => {
  const [locale] = useState<Locale>(() => {
    try {
      return normalizeLocale(localStorage.getItem('portfolio-locale'));
    } catch {
      return 'en';
    }
  });
  const copy = UI_COPY[locale].notFound;

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = copy.documentTitle;
  }, [copy.documentTitle, locale]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#F4F7F5] text-[#0E1A15] dark:bg-[#070C0A] dark:text-[#ECF4EF]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 retro-grid-bg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(108,230,188,0.2),transparent_45%),radial-gradient(circle_at_80%_30%,rgba(197,174,255,0.24),transparent_45%)]"
      />

      <header className="relative z-10 max-w-5xl mx-auto px-6 pt-6 md:px-10">
        <a
          href={import.meta.env.BASE_URL}
          className="inline-flex min-h-11 items-center gap-2 font-display-arch text-sm font-semibold tracking-[-0.02em] hover:text-[#147D5B] dark:hover:text-[#6CE6BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
        >
          <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
          <span>Arshak Akopian · OTZUKI</span>
        </a>
      </header>

      <main className="relative z-10 max-w-5xl mx-auto px-6 py-10 md:px-10 md:py-16">
        <div className="space-y-8">
          <div className="space-y-3">
            <p className="flex items-center gap-2 font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
              <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
              {copy.eyebrow}
            </p>
            <h1 className="font-serif-editorial text-6xl sm:text-8xl md:text-9xl font-semibold leading-[0.92] tracking-[-0.055em]">
              4<span className="text-[#147D5B] dark:text-[#6CE6BC]">0</span>
              <span className="text-[#6746C4] dark:text-[#C5AEFF]">4</span>
            </h1>
            <p className="max-w-xl text-sm md:text-base text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 leading-relaxed">
              {copy.body}
            </p>
          </div>

          <div className="relative border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB]/92 dark:bg-[#0D1512]/92 p-4 md:p-6 overflow-x-auto">
            <CornerNodes variant="mint-iris" />
            <pre
              role="img"
              aria-label={copy.artAria}
              data-testid="not-found-ascii"
              className="relative z-10 min-w-[520px] sm:min-w-0 text-[9px] sm:text-[10px] md:text-xs leading-[1.25] tracking-[0.02em] text-[#147D5B] dark:text-[#6CE6BC] whitespace-pre font-mono-code"
            >
              {ASCII_ERROR_SCENE}
            </pre>
          </div>

          <a
            href={import.meta.env.BASE_URL}
            className="btn-notched inline-flex min-h-11 items-center gap-2 bg-[#58D5A7] dark:bg-[#6CE6BC] px-5 py-3 font-display-arch text-sm font-semibold text-[#071610] transition-colors hover:bg-[#42C595] dark:hover:bg-[#56DBB0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF]"
          >
            <ArrowLeft aria-hidden="true" className="w-4 h-4" />
            {copy.homeBtn}
          </a>
        </div>
      </main>
    </div>
  );
};
