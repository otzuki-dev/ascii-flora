import {
  lazy,
  startTransition,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ArrowDown, ArrowDownRight, ArrowUpRight, Moon, Sun } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ApproachAndContact } from './components/ApproachAndContact';
import { CommandPalette } from './components/CommandPalette';
import {
  BotanicalDivider,
  CornerNodes,
  HellenicFloralMark,
  OliveLaurelMark,
  ZeroGravityCard,
} from './components/ArchitecturalFrame';
import { DitherAsciiStage } from './components/DitherAsciiStage';
import { DitheredMediaCanvas } from './components/DitheredMediaCanvas';
import { DitherLabSection } from './components/DitherLabSection';
import { FloatingSlidesDeck } from './components/FloatingSlidesDeck';
import { Navbar } from './components/Navbar';
import { NotFoundPage } from './components/NotFoundPage';
import { NotesSection } from './components/NotesSection';
import { ProjectsBentoGrid } from './components/ProjectsBentoGrid';
import { SiteLoader } from './components/SiteLoader';
import { NOTES_COPY } from './data/notes';
import { LOCALE_OPTIONS, TRANSLATIONS } from './data/translations';
import { UI_COPY } from './data/uiCopy';
import { assetUrl } from './utils/assetUrl';
import { sampleBlueNoiseThreshold } from './utils/imageDitherEngine';
import { Locale, normalizeLocale, wrapSlideIndex } from './utils/portfolioLogic';

const LazyProjectPortalModal = lazy(() =>
  import('./components/ProjectPortalModal').then((module) => ({
    default: module.ProjectPortalModal,
  }))
);

const shouldReduceMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function isNotFoundRoute() {
  if (typeof window === 'undefined') return false;
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const basePath = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const isRoot =
    pathname === '/' ||
    pathname === '/index.html' ||
    pathname === basePath ||
    pathname === `${basePath}/index.html`;
  return !isRoot || new URLSearchParams(window.location.search).get('notfound') === '1';
}

export default function App() {
  return isNotFoundRoute() ? <NotFoundPage /> : <PortfolioApp />;
}

function PortfolioApp() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroHeadlineY = useTransform(heroScroll, [0, 1], [0, -42]);
  const heroCardY = useTransform(heroScroll, [0, 1], [0, 32]);
  const heroKpiY = useTransform(heroScroll, [0, 1], [0, -14]);

  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return true;
  });

  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      try {
        return normalizeLocale(localStorage.getItem('portfolio-locale'));
      } catch {
        return 'en';
      }
    }
    return 'en';
  });

  const [activePortalId, setActivePortalId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [loaderVisible, setLoaderVisible] = useState<boolean>(true);
  const [sitePhase, setSitePhase] = useState<number>(0);
  const [inkWash, setInkWash] = useState<{ key: number; kind: 'theme' | 'scene' } | null>(
    null
  );
  const isDarkRef = useRef(isDark);
  const inkKeyRef = useRef(0);
  const inkTimerRef = useRef<number | null>(null);
  const themeTimerRef = useRef<number | null>(null);

  const copy = TRANSLATIONS[locale];
  const uiCopy = UI_COPY[locale];
  const activePortal = useMemo(
    () =>
      activePortalId
        ? copy.projects.find((p) => p.id === activePortalId) ?? copy.projects[0]
        : null,
    [activePortalId, copy.projects]
  );

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.title = copy.htmlTitle;
    }
    try {
      localStorage.setItem('portfolio-locale', locale);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [locale, copy.htmlTitle]);

  // Pre-bake a genuine 128x128 Blue-Noise tile once in memory (zero SVG filter CPU cost!)
  const blueNoiseDataUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    if (!ctx) return '';
    const img = ctx.createImageData(size, size);
    const d = img.data;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = (y * size + x) * 4;
        const n = sampleBlueNoiseThreshold(x, y);
        const shade = Math.round(n * 255);
        d[i] = shade;
        d[i + 1] = shade;
        d[i + 2] = shade;
        d[i + 3] = n > 0.55 ? 200 : 75;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }, []);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  const triggerInkWash = useCallback((kind: 'theme' | 'scene') => {
    if (shouldReduceMotion()) return;
    inkKeyRef.current += 1;
    setInkWash({ key: inkKeyRef.current, kind });
    if (inkTimerRef.current !== null) window.clearTimeout(inkTimerRef.current);
    inkTimerRef.current = window.setTimeout(
      () => setInkWash(null),
      kind === 'theme' ? 520 : 430
    );
  }, []);

  const applyTheme = useCallback((next: boolean) => {
    isDarkRef.current = next;
    setIsDark(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('portfolio-theme', next ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next = !isDarkRef.current;
    if (shouldReduceMotion()) {
      applyTheme(next);
      return;
    }
    triggerInkWash('theme');
    if (themeTimerRef.current !== null) window.clearTimeout(themeTimerRef.current);
    themeTimerRef.current = window.setTimeout(() => {
      themeTimerRef.current = null;
      applyTheme(next);
    }, 140);
  }, [applyTheme, triggerInkWash]);

  useEffect(() => {
    const handleGlobalShortcut = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';

      if (
        !isTyping &&
        !activePortal &&
        !paletteOpen &&
        e.key.toLowerCase() === 't'
      ) {
        toggleTheme();
      }
    };

    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [activePortal, paletteOpen, toggleTheme]);

  useEffect(() => {
    const handlePaletteShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (activePortal) return;
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };

    window.addEventListener('keydown', handlePaletteShortcut);
    return () => window.removeEventListener('keydown', handlePaletteShortcut);
  }, [activePortal]);

  useEffect(() => {
    const handleSceneChange = () => triggerInkWash('scene');
    window.addEventListener('stage-scene-change', handleSceneChange);
    return () => window.removeEventListener('stage-scene-change', handleSceneChange);
  }, [triggerInkWash]);

  useEffect(() => {
    return () => {
      if (inkTimerRef.current !== null) window.clearTimeout(inkTimerRef.current);
      if (themeTimerRef.current !== null) window.clearTimeout(themeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (sitePhase >= 8) return;
    const timer = window.setTimeout(
      () => startTransition(() => setSitePhase((phase) => Math.min(8, phase + 1))),
      sitePhase === 0 ? 80 : 120
    );
    return () => window.clearTimeout(timer);
  }, [sitePhase]);

  const handleLoaderRevealComplete = useCallback(() => {
    setLoaderVisible(false);
  }, []);

  const handlePortalNavigate = (direction: 'prev' | 'next') => {
    if (!activePortal) return;
    const currentIdx = copy.projects.findIndex((p) => p.id === activePortal.id);
    if (currentIdx === -1) return;
    const delta = direction === 'next' ? 1 : -1;
    const nextIdx = wrapSlideIndex(currentIdx + delta, copy.projects.length);
    setActivePortalId(copy.projects[nextIdx].id);
  };

  const scrollToSection = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: shouldReduceMotion() ? 'auto' : 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth' });
    }
  };

  const handlePaletteNavigate = (id: string) => {
    setPaletteOpen(false);
    scrollToSection(id);
  };

  const handlePaletteOpenCase = (id: string) => {
    setPaletteOpen(false);
    setActivePortalId(id);
  };

  return (
    <div
      id="top"
      aria-busy={loaderVisible}
      className="relative min-h-screen bg-[#F4F7F5] text-[#0E1A15] dark:bg-[#070C0A] dark:text-[#ECF4EF] overflow-x-clip"
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:min-h-11 focus:items-center focus:bg-[#58D5A7] focus:px-4 focus:font-display-arch focus:text-sm focus:font-semibold focus:text-[#071610] focus:outline-none focus:ring-2 focus:ring-[#6746C4]"
      >
        {uiCopy.skipToContent}
      </a>

      {/* Floating Pastel Zelyonka & Iris Gradient Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="aurora-orb-a absolute -top-36 -left-32 w-[52vw] h-[52vw] min-w-[340px] min-h-[340px] rounded-full bg-[radial-gradient(circle,rgba(108,230,188,0.20)_0%,rgba(197,174,255,0.12)_42%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(108,230,188,0.14)_0%,rgba(197,174,255,0.08)_42%,transparent_72%)]" />
        <div className="aurora-orb-b absolute top-[14%] -right-28 w-[58vw] h-[58vw] min-w-[380px] min-h-[380px] rounded-full bg-[radial-gradient(circle,rgba(197,174,255,0.30)_0%,rgba(148,116,255,0.14)_38%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(197,174,255,0.22)_0%,rgba(148,116,255,0.09)_38%,transparent_72%)]" />
        <div className="aurora-orb-c absolute -bottom-32 left-[18%] w-[56vw] h-[46vw] min-w-[340px] min-h-[300px] rounded-full bg-[radial-gradient(circle,rgba(197,174,255,0.20)_0%,rgba(108,230,188,0.13)_40%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(197,174,255,0.14)_0%,rgba(108,230,188,0.09)_40%,transparent_72%)]" />
      </div>

      {/* Full-Viewport Living Wildflower Meadow ASCII Backdrop (Interactive on Cursor Move) */}
      <DitherAsciiStage
        isDark={isDark}
        paused={loaderVisible}
        className="fixed inset-0 z-[1] opacity-100"
      />

      {/* Crisp Botanical Stipple Coordinate Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] retro-grid-bg"
      />

      {/* Gentle Baked Blue-Noise Atmospheric Micro-Dither Veil */}
      <div
        aria-hidden="true"
        style={blueNoiseDataUrl ? { backgroundImage: `url(${blueNoiseDataUrl})` } : undefined}
        className="pointer-events-none fixed inset-0 z-[3] blue-noise-overlay opacity-[0.06] dark:opacity-[0.07]"
      />

      {sitePhase >= 1 && (
      <div
        className="relative z-10"
        aria-hidden={loaderVisible || undefined}
        inert={loaderVisible}
      >
        <Navbar
          onOpenContact={() => scrollToSection('contact')}
          onOpenPalette={() => setPaletteOpen(true)}
          paletteCopy={uiCopy.palette}
          copy={copy.nav}
          locale={locale}
          onChangeLocale={setLocale}
          localeAria={copy.hero.localeAria}
        />

        <main id="main-content" tabIndex={-1} className="outline-none">
          {/* Hero over Living Flower-Field ASCII Canvas */}
          <section
            ref={heroRef}
            className="relative min-h-[90vh] flex flex-col justify-between pt-20 md:pt-24 pb-8 md:pb-10"
          >
            <div className="max-w-7xl w-full mx-auto px-6 md:px-10 flex-1 flex flex-col justify-between gap-6">
              {/* Top Portfolio Header Bar + EN|UA|RU Switch + Theme Switch */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#101915]/14 dark:border-[#ECF4EF]/14"
              >
                <div className="flex items-center gap-2 text-xs text-[#0E1A15]/85 dark:text-[#ECF4EF]/85 whitespace-nowrap bg-[#F4F7F5]/62 dark:bg-[#070C0A]/58 backdrop-blur-[3px] px-3.5 py-1.5 border border-[#6746C4]/25 dark:border-[#C5AEFF]/25 max-w-full overflow-hidden">
                  <HellenicFloralMark className="w-3.5 h-3.5 shrink-0 text-[#6746C4] dark:text-[#C5AEFF]" />
                  <span className="font-mono-code text-[#147D5B] dark:text-[#6CE6BC]">
                    {copy.hero.conceptStudy}
                  </span>
                  <span aria-hidden="true" className="text-[#6746C4] dark:text-[#C5AEFF]">
                    ·
                  </span>
                  <span className="font-display-arch text-[10px] sm:text-[11px] font-semibold tracking-[0.02em] text-[#0E1A15] dark:text-[#ECF4EF] truncate">
                    {copy.hero.studioBrand}
                  </span>
                  <span aria-hidden="true" className="hidden lg:inline text-[#6746C4] dark:text-[#C5AEFF]">
                    ·
                  </span>
                  <span className="hidden lg:inline font-mono-code text-[#6746C4] dark:text-[#C5AEFF]">
                    {copy.hero.portfolioPiece}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  <motion.button
                    type="button"
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={toggleTheme}
                    data-testid="theme-toggle-button"
                    aria-label={
                      isDark ? copy.hero.switchToLight : copy.hero.switchToDark
                    }
                    className="btn-notched inline-flex items-center gap-2 px-3.5 py-1.5 min-h-11 border border-[#6746C4]/32 dark:border-[#C5AEFF]/32 bg-[#FAFDFB]/78 dark:bg-[#0D1512]/72 backdrop-blur-[3px] text-xs font-medium text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#6746C4] dark:hover:border-[#C5AEFF] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5AEFF]"
                  >
                    {isDark ? (
                      <>
                        <Sun className="w-3.5 h-3.5 text-[#C5AEFF]" />
                        <span className="hidden sm:inline">{copy.hero.lightLabel}</span>
                      </>
                    ) : (
                      <>
                        <Moon className="w-3.5 h-3.5 text-[#6746C4]" />
                        <span className="hidden sm:inline">{copy.hero.darkLabel}</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>

              {/* Split Hero over Live Flower-Field ASCII Canvas */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center my-auto py-1">
                {/* Left 7 Cols: Zero-Gravity Frosted Hero Card */}
                <motion.div style={{ y: heroHeadlineY }} className="lg:col-span-7">
                  <ZeroGravityCard
                    tiltMax={3.8}
                    liftY={-6}
                    accentTone="mint-iris"
                    className="border border-[#6746C4]/28 dark:border-[#C5AEFF]/28 bg-[#F4F7F5]/56 dark:bg-[#070C0A]/52 backdrop-blur-[3px] p-6 md:p-9"
                  >
                    <div className="relative z-20 space-y-5">
                      <div>
                        <span className="btn-notched inline-flex items-center px-2.5 py-1 border border-[#6746C4]/30 dark:border-[#C5AEFF]/30 bg-[#FAFDFB]/78 dark:bg-[#0D1512]/72 font-mono-code text-[10px] font-medium text-[#6746C4] dark:text-[#C5AEFF] whitespace-nowrap">
                          Concept · Fictional demo data
                        </span>
                      </div>
                      <h1 className="font-serif-editorial text-[clamp(1.8rem,3.35vw,3.1rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-[#0E1A15] dark:text-[#ECF4EF]">
                        {copy.hero.words.map((token, idx) => (
                          <span
                            key={`${locale}-${token.text}-${idx}`}
                            className="inline-block overflow-hidden mr-[0.22em] pb-[0.16em] -mb-[0.16em] pr-[0.03em]"
                          >
                            <motion.span
                              initial={{ y: '105%', opacity: 0 }}
                              animate={{ y: '0%', opacity: 1 }}
                              transition={{
                                duration: 0.65,
                                delay: idx * 0.05,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                              className={`inline-block ${
                                token.accent === 'mint'
                                  ? 'text-[#147D5B] dark:text-[#6CE6BC]'
                                  : token.accent === 'iris'
                                  ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                                  : ''
                              }`}
                            >
                              {token.text}
                            </motion.span>
                          </span>
                        ))}
                      </h1>

                      <motion.p
                        key={`bio-${locale}`}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                        className="text-sm md:text-[15px] text-[#0E1A15]/84 dark:text-[#ECF4EF]/84 leading-[1.6] max-w-xl"
                      >
                        {copy.hero.bio}
                      </motion.p>

                      {/* Unified .btn-notched Buttons (Signature Zelyonka Mint & Iris Purple) */}
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1"
                      >
                        <motion.button
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => scrollToSection('works')}
                          className="btn-notched font-display-arch inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 min-h-11 bg-[#58D5A7] hover:bg-[#42C595] dark:bg-[#6CE6BC] dark:hover:bg-[#56DBB0] text-[#071610] text-xs font-semibold tracking-[-0.01em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5AEFF]"
                        >
                          <span>{copy.hero.exploreCases}</span>
                          <ArrowDownRight className="w-4 h-4" />
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setActivePortalId(copy.projects[0].id)}
                          className="btn-notched font-display-arch inline-flex items-center gap-2 px-5 py-2.5 min-h-11 bg-[#C5AEFF] hover:bg-[#B294FF] text-[#140B2E] text-xs font-semibold tracking-[-0.01em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
                        >
                          <span>{copy.hero.caseStudyBtn}</span>
                          <ArrowUpRight className="w-4 h-4 text-[#140B2E]" />
                        </motion.button>

                        <button
                          type="button"
                          onClick={() => scrollToSection('slides')}
                          aria-label={copy.hero.scrollAria}
                          className="group/scroll ml-auto hidden sm:inline-flex min-h-11 items-center gap-1.5 text-xs font-mono-code text-[#0E1A15]/75 dark:text-[#ECF4EF]/75 hover:text-[#147D5B] dark:hover:text-[#6CE6BC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                        >
                          <span>{copy.hero.scrollLabel}</span>
                          <ArrowDown className="w-3.5 h-3.5 transition-transform duration-200 group-hover/scroll:translate-y-0.5" />
                        </button>
                      </motion.div>
                    </div>
                  </ZeroGravityCard>
                </motion.div>

                {/* Right 5 Cols: Zero-Gravity Greek Floral Sculpture Plate */}
                <motion.div
                  style={{ y: heroCardY }}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.75, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="lg:col-span-5"
                >
                  <ZeroGravityCard
                    tiltMax={6.5}
                    liftY={-10}
                    accentTone="mint-iris"
                    className="border border-[#6746C4]/28 dark:border-[#C5AEFF]/28 bg-[#FAFDFB]/66 dark:bg-[#0D1512]/64 backdrop-blur-[3px] p-3 shadow-2xl shadow-black/15 dark:shadow-black/75"
                  >
                    <div className="relative z-20 aspect-[4/3] bg-[#101C16] overflow-hidden border border-[#101915]/15 dark:border-[#ECF4EF]/15">
                      <DitheredMediaCanvas
                        src={assetUrl('/src/assets/images/hero_greek_floral_bust_1797003866019.jpg')}
                        alt={copy.hero.plateAlt}
                        isDark={isDark}
                        seed={42}
                        algorithm="blue-noise"
                        contrastBoost={1.16}
                        mode="interactive-lens"
                      />
                    </div>

                    <div className="relative z-20 pt-2.5 px-1 flex items-center justify-between gap-3 text-[11px] font-mono-code text-[#0E1A15]/78 dark:text-[#ECF4EF]/78">
                      <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                        <HellenicFloralMark className="w-3 h-3 shrink-0 text-[#147D5B] dark:text-[#6CE6BC]" />
                        <span className="truncate">{copy.hero.plateCaption}</span>
                      </span>
                      <span className="text-[#6746C4] dark:text-[#C5AEFF] text-right whitespace-nowrap shrink-0">
                        {copy.hero.plateHint}
                      </span>
                    </div>
                  </ZeroGravityCard>
                </motion.div>
              </div>

              {/* 4-Column Architectural KPI Strip */}
              <motion.div
                style={{ y: heroKpiY }}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <ZeroGravityCard
                  tiltMax={2.5}
                  liftY={-6}
                  accentTone="mint-iris"
                  className="border border-[#6746C4]/26 dark:border-[#C5AEFF]/26 bg-[#FAFDFB]/68 dark:bg-[#0D1512]/64 backdrop-blur-[3px]"
                >
                  <div className="relative z-20 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#6746C4]/18 dark:divide-[#C5AEFF]/18">
                    {copy.metrics.map((metric, idx) => (
                      <div
                        key={`${locale}-${metric.label}`}
                        className={`px-4 sm:px-5 py-4 space-y-1 transition-all duration-200 hover:-translate-y-1 ${
                          idx % 2 === 0
                            ? 'hover:bg-[#6CE6BC]/[0.11]'
                            : 'hover:bg-[#C5AEFF]/[0.13]'
                        }`}
                      >
                        <p
                          className={`font-serif-editorial text-base sm:text-lg md:text-[1.22rem] font-semibold tracking-[-0.02em] leading-snug ${
                            idx === 0
                              ? 'text-[#0E1A15] dark:text-[#ECF4EF]'
                              : idx % 2 === 1
                              ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                              : 'text-[#147D5B] dark:text-[#6CE6BC]'
                          }`}
                        >
                          {metric.value}
                        </p>
                        <p className="text-xs text-[#0E1A15]/75 dark:text-[#ECF4EF]/75 leading-snug">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </ZeroGravityCard>
              </motion.div>

              <BotanicalDivider tone="mint-iris" />
            </div>
          </section>

          {/* Endless Continuous Dual Orbital Marquee Carousels */}
          {sitePhase >= 2 && (
          <div className="border-y border-[#101915]/15 dark:border-[#ECF4EF]/15 bg-[#F4F7F5]/92 dark:bg-[#070C0A]/92 overflow-hidden select-none">
            {/* Marquee Row 1: Continuous Infinite Typography Loop */}
            <div className="py-3.5 border-b border-[#101915]/12 dark:border-[#ECF4EF]/12 overflow-hidden">
              <div
                data-testid="marquee-strip-text"
                className="animate-marquee-left font-mono-code text-xs text-[#0E1A15]/76 dark:text-[#ECF4EF]/76"
              >
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center">
                    {[0, 1].map((rep) => (
                      <div key={`${half}-${rep}`} className="flex shrink-0 items-center">
                        {copy.marqueePhrases.map((phrase, idx) => (
                          <span
                            key={`${half}-${rep}-${idx}`}
                            className="inline-flex shrink-0 items-center gap-7 pr-7 whitespace-nowrap"
                          >
                            <span>{phrase}</span>
                            <HellenicFloralMark
                              className={`w-3.5 h-3.5 ${
                                idx % 2 === 0
                                  ? 'text-[#147D5B] dark:text-[#6CE6BC]'
                                  : 'text-[#6746C4] dark:text-[#C5AEFF]'
                              }`}
                            />
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Marquee Row 2: Continuous Infinite GPU Hover Discipline Cards Loop */}
            <div className="py-7 overflow-hidden">
              <div data-testid="marquee-strip-cards" className="animate-marquee-right">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-stretch">
                    {[0, 1].map((rep) => (
                      <div
                        key={`${half}-${rep}`}
                        className="flex shrink-0 items-stretch gap-5 pr-5"
                      >
                        {copy.disciplineTiles.map((tile, idx) => {
                          const isPurple = idx % 2 === 1;
                          const borderTopClass = isPurple
                            ? 'border-t-2 border-t-[#6746C4] dark:border-t-[#C5AEFF] hover:border-[#C5AEFF]'
                            : 'border-t-2 border-t-[#147D5B] dark:border-t-[#6CE6BC] hover:border-[#6CE6BC]';

                          return (
                            <div
                              key={`${half}-${rep}-${idx}`}
                              className={`relative group w-[268px] shrink-0 border border-[#101915]/18 dark:border-[#ECF4EF]/18 ${borderTopClass} bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 px-5 py-4 transition-all duration-300 ease-out hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_18px_36px_-14px_rgba(197,174,255,0.28)]`}
                            >
                              <CornerNodes variant="mint-iris" />
                              <div className="flex items-center justify-between gap-2 mb-1">
                                <span
                                  className={`font-mono-code text-[11px] ${
                                    isPurple
                                      ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                                      : 'text-[#147D5B] dark:text-[#6CE6BC]'
                                  }`}
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <HellenicFloralMark
                                  className={`w-3 h-3 group-hover:rotate-45 transition-transform duration-300 ${
                                    isPurple
                                      ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                                      : 'text-[#147D5B] dark:text-[#6CE6BC]'
                                  }`}
                                />
                              </div>
                              <p className="font-serif-editorial text-base md:text-[1.05rem] font-semibold tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                                {tile.title}
                              </p>
                              <p className="text-xs text-[#0E1A15]/70 dark:text-[#ECF4EF]/70 mt-1">
                                {tile.note}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          )}

          {/* Interactive Portfolio Chapters */}
          {sitePhase >= 3 && (
          <div className="bg-[#F4F7F5]/68 dark:bg-[#070C0A]/86">
            <FloatingSlidesDeck
              projects={copy.projects}
              isDark={isDark}
              onOpenPortal={(proj) => setActivePortalId(proj.id)}
              copy={copy.slidesSection}
            />

            {sitePhase >= 4 && <DitherLabSection isDark={isDark} copy={copy.labSection} />}

            {sitePhase >= 5 && (
            <ProjectsBentoGrid
              projects={copy.projects}
              isDark={isDark}
              onOpenPortal={(proj) => setActivePortalId(proj.id)}
              copy={copy.worksSection}
            />
            )}

            {sitePhase >= 6 && <NotesSection copy={NOTES_COPY[locale]} />}

            {sitePhase >= 7 && (
            <ApproachAndContact
              isDark={isDark}
              approachCopy={copy.approachSection}
              contactCopy={copy.contactSection}
            />
            )}
          </div>
          )}
        </main>

        {/* Clean Minimalist Footer */}
        {sitePhase >= 8 && (
        <footer className="border-t border-[#101915]/14 dark:border-[#ECF4EF]/14 bg-[#F4F7F5]/92 dark:bg-[#070C0A]/92 py-10">
          <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-6">
            <BotanicalDivider tone="mint-iris" />
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#0E1A15]/72 dark:text-[#ECF4EF]/72">
              <div className="flex flex-wrap items-center gap-3">
                <OliveLaurelMark className="w-20 h-7 shrink-0" />
                <span className="font-display-arch text-sm font-semibold tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                  {copy.footer.authorName}
                </span>
                <span aria-hidden="true" className="text-[#6746C4] dark:text-[#C5AEFF]">
                  ·
                </span>
                <span className="font-mono-code text-[#147D5B] dark:text-[#6CE6BC]">
                  {copy.footer.studioBrand}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-code text-[#6746C4] dark:text-[#C5AEFF]">© 2026</span>
                <span className="btn-notched inline-flex items-center px-2.5 py-1 border border-[#6746C4]/28 dark:border-[#C5AEFF]/28 bg-[#FAFDFB]/70 dark:bg-[#0D1512]/65 font-mono-code text-[10px] text-[#6746C4] dark:text-[#C5AEFF] whitespace-nowrap">
                  Concept · Fictional demo data
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                <a
                  href="#slides"
                  className="inline-flex min-h-11 items-center hover:text-[#147D5B] dark:hover:text-[#6CE6BC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {copy.footer.showcase}
                </a>
                <a
                  href="#lab"
                  className="inline-flex min-h-11 items-center hover:text-[#6746C4] dark:hover:text-[#C5AEFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {copy.footer.visualLab}
                </a>
                <a
                  href="#works"
                  className="inline-flex min-h-11 items-center hover:text-[#147D5B] dark:hover:text-[#6CE6BC] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {copy.footer.work}
                </a>
                <a
                  href="#notes"
                  className="inline-flex min-h-11 items-center hover:text-[#6746C4] dark:hover:text-[#C5AEFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {copy.nav.notes}
                </a>
                <a
                  href="#approach"
                  className="inline-flex min-h-11 items-center hover:text-[#6746C4] dark:hover:text-[#C5AEFF] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {copy.footer.about}
                </a>

                <div
                  role="group"
                  aria-label={copy.hero.localeAria}
                  className="inline-flex items-center border border-[#101915]/18 dark:border-[#ECF4EF]/18 p-0.5"
                >
                  {LOCALE_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      aria-pressed={locale === opt.code}
                      aria-label={opt.nativeName}
                      onClick={() => setLocale(opt.code)}
                      className={`font-mono-code px-2 min-h-11 min-w-9 text-[10px] font-semibold cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC] ${
                        locale === opt.code
                          ? 'bg-[#6CE6BC] text-[#071610]'
                          : 'text-[#0E1A15]/68 dark:text-[#ECF4EF]/68 hover:text-[#0E1A15] dark:hover:text-[#ECF4EF]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="btn-notched inline-flex min-h-11 items-center px-3.5 py-1.5 border border-[#101915]/18 dark:border-[#ECF4EF]/18 hover:border-[#6CE6BC] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                >
                  {isDark ? copy.hero.lightLabel : copy.hero.darkLabel}
                </button>
              </div>
            </div>
          </div>
        </footer>
        )}
      </div>
      )}

      {inkWash && (
        <div
          key={inkWash.key}
          aria-hidden="true"
          data-testid={`ink-wash-${inkWash.kind}`}
          className={`ink-wash ink-wash-${inkWash.kind} pointer-events-none fixed inset-0 z-[80]`}
        />
      )}

      <CommandPalette
        open={paletteOpen}
        isDark={isDark}
        locale={locale}
        navCopy={copy.nav}
        projects={copy.projects}
        copy={uiCopy.palette}
        onClose={() => setPaletteOpen(false)}
        onNavigateSection={handlePaletteNavigate}
        onOpenCase={handlePaletteOpenCase}
        onToggleTheme={toggleTheme}
        onChangeLocale={setLocale}
      />

      {activePortal && (
        <Suspense fallback={null}>
          <LazyProjectPortalModal
            project={activePortal}
            isDark={isDark}
            onClose={() => setActivePortalId(null)}
            onNavigate={handlePortalNavigate}
            copy={copy.modal}
          />
        </Suspense>
      )}

      {loaderVisible && (
        <SiteLoader
          locale={locale}
          isDark={isDark}
          onRevealComplete={handleLoaderRevealComplete}
        />
      )}
    </div>
  );
}
