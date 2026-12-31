import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  computeFloatingSlideTransform,
  PortfolioProject,
  wrapSlideIndex,
} from '../utils/portfolioLogic';
import { TranslationContent } from '../data/translations';
import { assetUrl } from '../utils/assetUrl';
import { CornerNodes, HellenicFloralMark, OliveLaurelMark } from './ArchitecturalFrame';
import { DitheredMediaCanvas } from './DitheredMediaCanvas';

interface FloatingSlidesDeckProps {
  projects: readonly PortfolioProject[];
  isDark: boolean;
  onOpenPortal: (project: PortfolioProject) => void;
  copy: TranslationContent['slidesSection'];
}

/**
 * Zero-GC 60fps GPU-Driven Floating Orbital Carousel:
 * Applies 3D orbit transforms and weightless vertical bobbing directly to compositor
 * `transform` styles inside rAF without triggering React reconciliations at 60fps.
 */
export const FloatingSlidesDeck: React.FC<FloatingSlidesDeckProps> = ({
  projects,
  isDark,
  onOpenPortal,
  copy,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardElsRef = useRef<(HTMLDivElement | null)[]>([]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const deckY = useTransform(scrollYProgress, [0, 1], [24, -24]);

  const total = projects.length;
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [inView, setInView] = useState<boolean>(false);

  const activeIndexRef = useRef<number>(0);
  const inViewRef = useRef<boolean>(false);
  const orbitPhaseRef = useRef<number>(0);
  const floatClockRef = useRef<number>(0);
  const tiltRef = useRef<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const pausedRef = useRef<boolean>(false);
  const pendingNudgeRef = useRef<number>(0);
  const dragStartX = useRef<number | null>(null);

  const activeSlide = projects[activeIndex];

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        const visible = entry?.isIntersecting ?? false;
        inViewRef.current = visible;
        setInView(visible);
      },
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let lastAttrTs = 0;

    const applyCardTransforms = (orbit: number, clock: number, rx: number, ry: number) => {
      for (let idx = 0; idx < total; idx++) {
        const cardEl = cardElsRef.current[idx];
        if (!cardEl) continue;

        const tf = computeFloatingSlideTransform(idx, orbit, total);
        const activeTiltX = tf.isActive ? rx : 0;
        const activeTiltY = tf.isActive ? ry : 0;
        const floatBobY = Math.sin(clock * 1.1 + idx * 1.4) * 10;

        cardEl.style.transform = `translate3d(${tf.translateXPercent.toFixed(2)}%, ${(
          (tf.isActive ? -6 : 10) + floatBobY
        ).toFixed(2)}px, ${tf.translateZ.toFixed(1)}px) scale(${tf.scale.toFixed(
          4
        )}) rotateY(${(tf.rotateY + activeTiltY).toFixed(2)}deg) rotateX(${activeTiltX}deg)`;
        cardEl.style.opacity = tf.opacity.toFixed(3);
        cardEl.style.zIndex = String(tf.zIndex);
        cardEl.style.pointerEvents = tf.opacity <= 0.02 ? 'none' : 'auto';
      }
    };

    applyCardTransforms(
      ((orbitPhaseRef.current % total) + total) % total,
      floatClockRef.current,
      0,
      0
    );

    if (!inView) {
      return;
    }

    const tick = (now: number) => {
      if (document.hidden || !inViewRef.current) {
        lastTs = now;
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      floatClockRef.current += dt;

      const nudgeDelta = pendingNudgeRef.current * Math.min(1, dt * 6.5);
      pendingNudgeRef.current -= nudgeDelta;
      const autoDrift = pausedRef.current ? 0 : dt * 0.21;

      if (Math.abs(nudgeDelta) > 0.0001 || autoDrift > 0) {
        orbitPhaseRef.current = (orbitPhaseRef.current + autoDrift + nudgeDelta + total) % total;
      }

      const normalizedOrbit = ((orbitPhaseRef.current % total) + total) % total;
      applyCardTransforms(
        normalizedOrbit,
        floatClockRef.current,
        tiltRef.current.rx,
        tiltRef.current.ry
      );

      if (stageRef.current && now - lastAttrTs > 120) {
        lastAttrTs = now;
        stageRef.current.setAttribute('data-orbit-phase', normalizedOrbit.toFixed(3));
      }

      const nextIdx = wrapSlideIndex(Math.round(normalizedOrbit), total);
      if (nextIdx !== activeIndexRef.current) {
        activeIndexRef.current = nextIdx;
        setActiveIndex(nextIdx);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [total, inView]);

  const stepSlide = (delta: number) => {
    pausedRef.current = false;
    pendingNudgeRef.current += delta;
  };

  const focusSlideIndex = (targetIdx: number) => {
    pausedRef.current = false;
    const normalizedOrbit = ((orbitPhaseRef.current % total) + total) % total;
    let diff = targetIdx - normalizedOrbit;
    while (diff > total / 2) diff -= total;
    while (diff < -total / 2) diff += total;
    pendingNudgeRef.current = diff;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartX.current === null) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(dx) > 40) {
      stepSlide(dx < 0 ? 1 : -1);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    tiltRef.current = {
      rx: Number((-ny * 5.5).toFixed(2)),
      ry: Number((nx * 7).toFixed(2)),
    };
  };

  const handlePointerLeave = () => {
    dragStartX.current = null;
    tiltRef.current = { rx: 0, ry: 0 };
    pausedRef.current = false;
  };

  return (
    <section
      id="slides"
      ref={sectionRef}
      className="relative scroll-mt-20 py-14 md:py-20 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 overflow-hidden"
    >
      <div className="relative max-w-7xl mx-auto px-6 md:px-10">
        {/* Section Heading + Controls */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-6"
        >
          <div className="space-y-2.5 max-w-xl">
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]">
              <HellenicFloralMark className="w-4 h-4 text-[#147D5B] dark:text-[#6CE6BC]" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#0E1A15] dark:text-[#ECF4EF]">
              {copy.title}
            </h2>
            <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
            <span
              data-testid="slides-counter"
              className="font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC] mr-2"
            >
              {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <motion.button
              type="button"
              whileHover={{ x: -2, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => stepSlide(-1)}
              aria-label={copy.prevAria}
              className="btn-notched inline-flex items-center justify-center w-11 h-11 border border-[#147D5B]/35 dark:border-[#6CE6BC]/35 bg-[#FAFDFB] dark:bg-[#0D1512] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#147D5B] dark:hover:border-[#6CE6BC] hover:text-[#147D5B] dark:hover:text-[#6CE6BC] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CE6BC]"
            >
              <ArrowLeft className="w-4 h-4" />
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ x: 2, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => stepSlide(1)}
              aria-label={copy.nextAria}
              className="btn-notched inline-flex items-center justify-center w-11 h-11 border border-[#6746C4]/35 dark:border-[#C5AEFF]/35 bg-[#FAFDFB] dark:bg-[#0D1512] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#6746C4] dark:hover:border-[#C5AEFF] hover:text-[#6746C4] dark:hover:text-[#C5AEFF] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5AEFF]"
            >
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        {/* Continuous Floating 3D Perspective Carousel */}
        <motion.div
          ref={stageRef}
          style={{ y: deckY, perspective: '1450px' }}
          className="relative h-[515px] sm:h-[545px] md:h-[580px] w-full flex items-center justify-center touch-pan-y select-none"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          data-testid="floating-slides-stage"
          data-active-index={activeIndex}
          data-orbit-phase="0.000"
          data-slide-count={projects.length}
        >
          {projects.map((project, idx) => {
            const isCenter = idx === activeIndex;

            return (
              <div
                key={project.id}
                ref={(el) => {
                  cardElsRef.current[idx] = el;
                }}
                onPointerEnter={() => {
                  if (isCenter) pausedRef.current = true;
                }}
                onPointerLeave={() => {
                  if (isCenter) pausedRef.current = false;
                }}
                className="absolute w-[88%] sm:w-[62%] md:w-[46%] lg:w-[39%] max-w-[490px] will-change-transform"
              >
                {isCenter && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-6 bg-[radial-gradient(ellipse_at_center,rgba(108,230,188,0.18)_0%,rgba(197,174,255,0.15)_48%,transparent_76%)]"
                  />
                )}

                <motion.div
                  whileHover={{ y: -8, scale: 1.014 }}
                  transition={{ type: 'spring', stiffness: 250, damping: 20 }}
                  className={`relative group border transition-colors duration-300 ${
                    isCenter
                      ? 'border-[#147D5B]/75 dark:border-[#6CE6BC]/80 shadow-[0_26px_58px_-14px_rgba(108,230,188,0.24),0_14px_34px_-14px_rgba(197,174,255,0.22)]'
                      : 'border-[#101915]/25 dark:border-[#ECF4EF]/24 shadow-[0_18px_40px_-14px_rgba(0,0,0,0.45)]'
                  } bg-[#FAFDFB] dark:bg-[#0D1512] opacity-100`}
                >
                  <CornerNodes variant="mint-iris" />

                  <div className="overflow-hidden bg-[#FAFDFB] dark:bg-[#0D1512]">
                    <div className="relative aspect-[5/4] min-h-[280px] sm:min-h-[310px] md:min-h-[345px] bg-[#0B120F] overflow-hidden">
                      <DitheredMediaCanvas
                        src={assetUrl(project.image)}
                        alt={project.imageAlt}
                        isDark={isDark}
                        seed={project.asciiSeed}
                        algorithm="atkinson"
                        mode="interactive-lens"
                        paused={!inView}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070E0B]/92 via-[#070E0B]/35 to-transparent"
                      />
                      <div className="pointer-events-none absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 text-white">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-zinc-200 mb-1.5">
                            <span className="font-mono-code text-[#6CE6BC]">{project.index}</span>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#C5AEFF] font-medium">{project.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-code text-zinc-300">{project.year}</span>
                          </div>
                          <h3 className="font-serif-editorial text-xl md:text-[1.7rem] font-bold leading-[1.06] tracking-[-0.025em]">
                            {project.title}
                          </h3>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#FAFDFB] dark:bg-[#0D1512] border-t border-[#101915]/14 dark:border-[#ECF4EF]/14">
                      <div className="space-y-1 min-w-0">
                        <p className="font-mono-code text-[11px] text-[#6746C4] dark:text-[#C5AEFF]">
                          {project.client} · {project.metrics[0]?.value}
                        </p>
                        <p className="text-xs sm:text-sm text-[#0E1A15]/82 dark:text-[#ECF4EF]/82 line-clamp-2 leading-snug">
                          {project.subtitle}
                        </p>
                      </div>
                      {isCenter ? (
                        <button
                          type="button"
                          onClick={() => onOpenPortal(project)}
                          className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-4 py-2.5 min-h-11 bg-[#54D1A3] hover:bg-[#42C595] dark:bg-[#70E8BD] dark:hover:bg-[#5ADDB0] text-[#071610] text-xs font-semibold tracking-[0.01em] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF]"
                        >
                          <span>{copy.openCase}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => focusSlideIndex(idx)}
                          className="btn-notched font-display-arch px-4 py-2.5 min-h-11 border border-[#6746C4]/35 dark:border-[#C5AEFF]/35 bg-[#C5AEFF]/12 text-xs font-medium text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#6CE6BC] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                        >
                          {copy.viewSlide}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </motion.div>

        {/* Footer Plate Line */}
        {activeSlide && (
          <div className="mt-6 pt-5 border-t border-[#101915]/15 dark:border-[#ECF4EF]/15 flex flex-wrap items-center justify-between gap-4 text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
            <span className="inline-flex items-center gap-2 font-mono-code">
              <HellenicFloralMark className="w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC]" />
              <span>
                {copy.activePrefix} · {activeSlide.index} · {activeSlide.title}
              </span>
            </span>
            <OliveLaurelMark className="hidden sm:block w-[72px] h-[22px] shrink-0 opacity-90" />
            <span className="font-mono-code text-[#6746C4] dark:text-[#C5AEFF]">
              {activeSlide.liveDomain}
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
