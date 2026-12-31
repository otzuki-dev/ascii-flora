import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, MoveHorizontal, X } from 'lucide-react';
import { motion } from 'motion/react';
import { assetUrl } from '../utils/assetUrl';
import { PortfolioProject } from '../utils/portfolioLogic';
import { TranslationContent } from '../data/translations';
import { CornerNodes } from './ArchitecturalFrame';
import { DitheredMediaCanvas } from './DitheredMediaCanvas';

interface ProjectPortalModalProps {
  project: PortfolioProject | null;
  isDark: boolean;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  copy: TranslationContent['modal'];
}

type PortalTab = 'aperture' | 'architecture';

export const ProjectPortalModal: React.FC<ProjectPortalModalProps> = ({
  project,
  isDark,
  onClose,
  onNavigate,
  copy,
}) => {
  const [activeTab, setActiveTab] = useState<PortalTab>('aperture');
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [imgFailed, setImgFailed] = useState<boolean>(false);
  const isDraggingSplitRef = useRef<boolean>(false);

  const updateSplitFromClientX = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
    setSplitPercent(pct);
  };

  useEffect(() => {
    setActiveTab('aperture');
    setSplitPercent(50);
    setImgFailed(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        onNavigate('prev');
      } else if (e.key === 'ArrowRight') {
        onNavigate('next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose, onNavigate]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-title"
      onClick={onClose}
      data-testid="project-portal-modal"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.97, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative group w-full max-w-5xl border border-[#101915]/25 dark:border-[#ECF4EF]/25 bg-[#F4F7F5] dark:bg-[#070C0A] text-[#0E1A15] dark:text-[#ECF4EF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CornerNodes variant="mint-iris" />

        <div className="max-h-[90vh] overflow-y-auto">
          {/* Top Case Study Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-4 border-b border-[#101915]/15 dark:border-[#ECF4EF]/15 bg-[#F4F7F5]/95 dark:bg-[#070C0A]/95 backdrop-blur-md">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                <span className="font-mono-code text-[#147D5B] dark:text-[#6CE6BC]">
                  {copy.caseLabel} · {project.index}
                </span>
                <span aria-hidden="true">·</span>
                <span>{project.client}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-code text-[#6746C4] dark:text-[#C5AEFF]">
                  {project.year}
                </span>
              </div>
              <h2
                id="portal-title"
                className="font-serif-editorial text-xl md:text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.025em] truncate"
              >
                {project.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeAria}
              className="btn-notched inline-flex items-center justify-center w-10 h-10 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB] dark:bg-[#0D1512] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#72EAB8] transition-colors duration-150 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#72EAB8]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Streamlined Portal Inspection Tabs */}
          <div className="px-6 pt-5 flex flex-wrap items-center justify-between gap-4">
            <div
              className="inline-flex items-center gap-1.5"
              role="tablist"
              aria-label={copy.tabAria}
            >
              {(
                [
                  { id: 'aperture', label: copy.tabComparison },
                  { id: 'architecture', label: copy.tabStory },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`btn-notched font-display-arch px-4 py-2 min-h-11 text-xs font-semibold tracking-[-0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#72EAB8] ${
                      active
                        ? 'bg-[#54D1A3] dark:bg-[#70E8BD] text-[#071610]'
                        : 'border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB] dark:bg-[#0D1512] text-[#0E1A15]/75 dark:text-[#ECF4EF]/75 hover:border-[#C5AEFF]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <span className="font-mono-code text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
              {project.role} · {project.liveDomain}
            </span>
          </div>

          {/* Portal Stage Body */}
          <div className="p-6 space-y-8">
            {activeTab === 'aperture' && (
              <div className="space-y-6">
                {/* Real-Time Photo <-> Live Serpentine Atkinson Dither Split */}
                <div
                  onPointerDown={(e) => {
                    isDraggingSplitRef.current = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateSplitFromClientX(e.clientX, e.currentTarget);
                  }}
                  onPointerMove={(e) => {
                    if (!isDraggingSplitRef.current) return;
                    updateSplitFromClientX(e.clientX, e.currentTarget);
                  }}
                  onPointerUp={(e) => {
                    if (isDraggingSplitRef.current) {
                      isDraggingSplitRef.current = false;
                      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                        e.currentTarget.releasePointerCapture(e.pointerId);
                      }
                    }
                  }}
                  onPointerCancel={() => {
                    isDraggingSplitRef.current = false;
                  }}
                  className="relative aspect-[16/9] overflow-hidden border border-[#101915]/25 dark:border-[#ECF4EF]/25 bg-[#0D1612] select-none cursor-ew-resize touch-none"
                >
                  {/* Isolated Dither Canvas Layer (z-0 isolate traps canvas z-10 internally) */}
                  <div className="absolute inset-0 z-0 isolate">
                    <DitheredMediaCanvas
                      src={assetUrl(project.image)}
                      alt={`${project.title} — ${copy.ditherAltSuffix}`}
                      isDark={isDark}
                      seed={project.asciiSeed}
                      algorithm="atkinson"
                      mode="dither-only"
                    />
                  </div>

                  {/* Clipped High-Resolution Render Layer */}
                  <div
                    className="pointer-events-none absolute inset-0 z-10"
                    style={{
                      clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
                    }}
                  >
                    {!imgFailed ? (
                      <img
                        src={assetUrl(project.image)}
                        alt={project.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() => setImgFailed(true)}
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-[#0D1512] text-[#ECF4EF]">
                        <p className="font-mono-code text-xs text-[#6CE6BC] mb-2">
                          {project.index} · {project.categoryLabel}
                        </p>
                        <p className="font-serif-editorial text-3xl">{project.title}</p>
                      </div>
                    )}
                  </div>

                  {/* Crisp Layer Labels */}
                  {splitPercent >= 16 && (
                    <span className="pointer-events-none absolute top-3.5 left-4 z-20 text-[11px] font-mono-code text-[#ECF4EF] bg-[#070C0A]/78 backdrop-blur-xs px-2.5 py-1">
                      {copy.originalPhoto}
                    </span>
                  )}
                  {splitPercent <= 84 && (
                    <span className="pointer-events-none absolute top-3.5 right-4 z-20 text-[11px] font-mono-code text-[#6CE6BC] bg-[#070C0A]/78 backdrop-blur-xs px-2.5 py-1">
                      {copy.ditherLayer}
                    </span>
                  )}

                  {/* Mint + Iris Split Divider Line & Handle */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 z-30 -translate-x-1/2 flex items-center justify-center"
                    style={{ left: `${splitPercent}%` }}
                  >
                    <div className="w-[2px] h-full bg-gradient-to-b from-[#6CE6BC] via-[#ECF4EF] to-[#C5AEFF] shadow-[0_0_14px_rgba(108,230,188,0.85)]" />
                    <div className="btn-notched absolute w-8 h-8 flex items-center justify-center bg-[#FAFDFB] dark:bg-[#0B1410] border border-[#6CE6BC] shadow-lg shadow-black/40 text-[#147D5B] dark:text-[#6CE6BC]">
                      <MoveHorizontal className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>

                {/* Split Scrub Control */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB] dark:bg-[#0D1512]">
                  <label
                    htmlFor="portal-split-slider"
                    className="text-xs font-medium text-[#0E1A15]/82 dark:text-[#ECF4EF]/82"
                  >
                    {copy.splitLabel(splitPercent)}
                  </label>
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <span className="font-mono-code text-[11px] text-[#6746C4] dark:text-[#C5AEFF] tabular-nums w-9 text-right">
                      {splitPercent}%
                    </span>
                    <input
                      id="portal-split-slider"
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={splitPercent}
                      onChange={(e) => setSplitPercent(parseInt(e.target.value, 10))}
                      className="w-full sm:w-64 accent-[#54D1A3] dark:accent-[#72EAB8] cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 border border-[#101915]/20 dark:border-[#ECF4EF]/20 divide-y md:divide-y-0 md:divide-x divide-[#101915]/20 dark:divide-[#ECF4EF]/20 bg-[#FAFDFB]/85 dark:bg-[#0D1512]/85">
                  {project.metrics.map((metric) => (
                    <div key={metric.label} className="p-4">
                      <p className="text-xs text-[#0E1A15]/68 dark:text-[#ECF4EF]/68 mb-1">
                        {metric.label}
                      </p>
                      <p className="font-display-arch text-2xl font-bold tracking-tight text-[#0E1A15] dark:text-[#ECF4EF]">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-base text-[#0E1A15]/82 dark:text-[#ECF4EF]/82 leading-relaxed max-w-3xl">
                  {project.summary}
                </p>
              </div>
            )}

            {activeTab === 'architecture' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB] dark:bg-[#0D1512] space-y-3">
                  <h3 className="font-serif-editorial text-lg md:text-xl leading-tight font-semibold tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                    {copy.theBrief}
                  </h3>
                  <p className="text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 leading-relaxed">
                    {project.challenge}
                  </p>
                </div>

                <div className="p-6 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB] dark:bg-[#0D1512] space-y-3">
                  <h3 className="font-serif-editorial text-lg md:text-xl leading-tight font-semibold tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                    {copy.approachBuild}
                  </h3>
                  <p className="text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 leading-relaxed">
                    {project.solution}
                  </p>
                </div>

                <div className="md:col-span-2 pt-4 border-t border-[#101915]/15 dark:border-[#ECF4EF]/15 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs font-medium text-[#0E1A15]/68 dark:text-[#ECF4EF]/68">
                    {copy.toolsStack}
                  </span>
                  <p className="font-mono-code text-xs text-[#6746C4] dark:text-[#C5AEFF]">
                    {project.architectureStack.join(' · ')}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer Case Traversal */}
          <div className="px-6 py-4 border-t border-[#101915]/15 dark:border-[#ECF4EF]/15 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              className="btn-notched font-display-arch inline-flex items-center gap-2 px-4 py-2 min-h-11 border border-[#101915]/20 dark:border-[#ECF4EF]/20 text-xs font-semibold tracking-[-0.01em] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#147D5B] dark:hover:border-[#72EAB8] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#72EAB8]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{copy.prevCase}</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('next')}
              className="btn-notched font-display-arch inline-flex items-center gap-2 px-4 py-2 min-h-11 border border-[#101915]/20 dark:border-[#ECF4EF]/20 text-xs font-semibold tracking-[-0.01em] text-[#0E1A15] dark:text-[#ECF4EF] hover:border-[#6746C4] dark:hover:border-[#C5AEFF] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#C5AEFF]"
            >
              <span>{copy.nextCase}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
