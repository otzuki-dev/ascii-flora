import React, { useEffect, useState } from 'react';
import { motion, useScroll } from 'motion/react';
import { LOCALE_OPTIONS, TranslationContent } from '../data/translations';
import { Locale } from '../utils/portfolioLogic';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

interface NavbarProps {
  onOpenContact: () => void;
  copy: TranslationContent['nav'];
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  localeAria: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenContact,
  copy,
  locale,
  onChangeLocale,
  localeAria,
}) => {
  const { scrollYProgress } = useScroll();

  const [activeId, setActiveId] = useState<string>('top');
  const [scrolled, setScrolled] = useState<boolean>(false);

  const navChapters = [
    { id: 'slides', num: 'I', label: copy.slides },
    { id: 'lab', num: 'II', label: copy.lab },
    { id: 'works', num: 'III', label: copy.works },
    { id: 'approach', num: 'IV', label: copy.approach },
    { id: 'contact', num: 'V', label: copy.contact },
  ] as const;

  useEffect(() => {
    const chapterIds = ['slides', 'lab', 'works', 'approach', 'contact'];
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 36);

      const viewportMid = y + window.innerHeight * 0.36;
      let current = 'top';
      for (const id of chapterIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= viewportMid) {
          current = id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const spineItems = [{ id: 'top', num: '0', label: copy.home }, ...navChapters];

  return (
    <>
      {/* Detached Floating Architectural Console Navbar */}
      <div className="fixed top-3 md:top-5 inset-x-0 z-40 px-3 sm:px-4 md:px-8 pointer-events-none">
        <motion.header
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className={`pointer-events-auto relative group mx-auto transition-[max-width,box-shadow] duration-200 border border-[#6746C4]/25 dark:border-[#C5AEFF]/25 backdrop-blur-[3px] ${
            scrolled
              ? 'max-w-5xl bg-[#F4F7F5]/88 dark:bg-[#070C0A]/86 shadow-xl shadow-black/10 dark:shadow-black/65'
              : 'max-w-6xl bg-[#F4F7F5]/78 dark:bg-[#070C0A]/76'
          }`}
        >
          <CornerNodes variant="mint-iris" />

          <div className="px-3 sm:px-4 md:px-6 h-13 md:h-14 flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
            <a
              href="#top"
              className="inline-flex items-center gap-1.5 sm:gap-2 font-display-arch text-xs sm:text-sm md:text-base font-semibold tracking-[-0.025em] text-[#0E1A15] dark:text-[#ECF4EF] whitespace-nowrap shrink-0 hover:text-[#147D5B] dark:hover:text-[#6CE6BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
            >
              <HellenicFloralMark className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#6746C4] dark:text-[#C5AEFF] shrink-0" />
              <span>Arshak Akopian</span>
            </a>

            <nav
              aria-label={copy.navAria}
              className="hidden md:flex items-center gap-4 lg:gap-5 font-display-arch text-[11px] font-medium tracking-[0.02em] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78"
            >
              {navChapters.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`relative py-1.5 whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'text-[#0E1A15] dark:text-[#ECF4EF]'
                        : 'hover:text-[#0E1A15] dark:hover:text-[#ECF4EF]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-reticle"
                        transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-gradient-to-r from-[#58D5A7] via-[#70E8BD] to-[#C5AEFF]"
                      />
                    )}
                  </a>
                );
              })}
            </nav>

            {/* Compact Trilingual Switcher + Unified .btn-notched CTA */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <div
                role="group"
                aria-label={localeAria}
                data-testid="navbar-locale-switcher"
                className="inline-flex items-center gap-0.5"
              >
                {LOCALE_OPTIONS.map((opt) => {
                  const active = locale === opt.code;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => onChangeLocale(opt.code)}
                      data-testid={`navbar-locale-${opt.code}`}
                      aria-pressed={active}
                      aria-label={opt.nativeName}
                      className={`btn-notched font-mono-code px-1.5 sm:px-2 py-1 min-h-[30px] text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC] ${
                        active
                          ? 'bg-[#58D5A7] dark:bg-[#6CE6BC] text-[#071610]'
                          : 'text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 hover:text-[#0E1A15] dark:hover:text-[#ECF4EF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={onOpenContact}
                className="btn-notched font-display-arch px-2.5 sm:px-4 md:px-5 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[38px] text-[10px] sm:text-[11px] font-semibold tracking-[-0.01em] text-[#140B2E] bg-[#C5AEFF] hover:bg-[#B294FF] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
              >
                {copy.sayHello}
              </motion.button>
            </div>
          </div>

          <motion.div
            aria-hidden="true"
            style={{ scaleX: scrollYProgress, transformOrigin: '0% 50%' }}
            className="h-[2px] w-full bg-gradient-to-r from-[#58D5A7] via-[#6CE6BC] to-[#C5AEFF]"
          />
        </motion.header>
      </div>

      {/* Always-Visible Slim Right-Edge Scroll Section Spine (MD+ Viewports, Zero Overlap) */}
      <aside
        aria-label={copy.spineAria}
        data-testid="right-scroll-indicator"
        className="hidden md:flex fixed right-2.5 lg:right-3.5 top-[38%] z-30 flex-col items-end pointer-events-none"
      >
        <div className="pointer-events-auto relative group border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5]/94 dark:bg-[#070C0A]/94 px-2 py-3 shadow-lg shadow-black/10 dark:shadow-black/55">
          <CornerNodes variant="mint-iris" />

          <div className="relative flex flex-col items-end gap-2.5 pr-2.5">
            {/* Vertical Continuous Gradient Progress Track */}
            <div
              aria-hidden="true"
              className="absolute right-0 top-1 bottom-1 w-[2px] bg-[#101915]/14 dark:bg-[#ECF4EF]/14 overflow-hidden"
            >
              <motion.div
                style={{ scaleY: scrollYProgress, transformOrigin: '50% 0%' }}
                className="w-full h-full bg-gradient-to-b from-[#6CE6BC] to-[#C5AEFF]"
              />
            </div>

            {spineItems.map((ch, idx) => {
              const isActive = activeId === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => jumpTo(ch.id)}
                  aria-label={`${copy.jumpToPrefix} ${ch.label}`}
                  data-active={isActive ? 'true' : 'false'}
                  className="group/item relative flex items-center gap-1.5 py-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
                >
                  {/* Floating Label Revealed Leftward on Item Hover */}
                  <span className="pointer-events-none absolute right-full mr-2.5 px-2 py-0.5 border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#F4F7F5]/95 dark:bg-[#070C0A]/95 font-mono-code text-[10px] text-[#0E1A15] dark:text-[#ECF4EF] whitespace-nowrap opacity-0 translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 transition-opacity duration-150">
                    {ch.label}
                  </span>

                  <span
                    className={`font-mono-code text-[10px] w-4 text-right whitespace-nowrap ${
                      isActive
                        ? idx % 2 === 0
                          ? 'text-[#147D5B] dark:text-[#6CE6BC] font-bold'
                          : 'text-[#6746C4] dark:text-[#C5AEFF] font-bold'
                        : 'text-[#0E1A15]/48 dark:text-[#ECF4EF]/48 group-hover/item:text-[#0E1A15] dark:group-hover/item:text-[#ECF4EF]'
                    }`}
                  >
                    {ch.num}
                  </span>
                  <span
                    className={`block h-[2px] ${
                      isActive
                        ? idx % 2 === 0
                          ? 'w-3 bg-[#6CE6BC]'
                          : 'w-3 bg-[#C5AEFF]'
                        : 'w-1.5 bg-[#0E1A15]/28 dark:bg-[#ECF4EF]/28 group-hover/item:w-2.5 group-hover/item:bg-[#6CE6BC]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
};
