import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  EyeOff,
  FileText,
  MoveHorizontal,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { TranslationContent } from '../data/translations';
import { assetUrl } from '../utils/assetUrl';
import { DitherAlgorithm } from '../utils/imageDitherEngine';
import {
  LAB_URL_DEFAULTS,
  LabUrlState,
  parseLabSearchState,
  serializeLabSearchState,
} from '../utils/labUrlState';
import { HellenicFloralMark, ZeroGravityCard } from './ArchitecturalFrame';
import { DitherCanvasHandle, DitheredMediaCanvas } from './DitheredMediaCanvas';

interface DitherLabSectionProps {
  isDark: boolean;
  copy: TranslationContent['labSection'];
}

const DEFAULT_LAB_IMAGE = assetUrl('/src/assets/images/lab_greek_floral_atrium_1797003865685.jpg');
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export const DitherLabSection: React.FC<DitherLabSectionProps> = ({ isDark, copy }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHandleRef = useRef<DitherCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  const [initialLabState] = useState<LabUrlState>(() =>
    typeof window === 'undefined'
      ? LAB_URL_DEFAULTS
      : parseLabSearchState(window.location.search)
  );
  const [algorithm, setAlgorithm] = useState<DitherAlgorithm>(initialLabState.algorithm);
  const [contrast, setContrast] = useState<number>(initialLabState.contrast);
  const [filterDisabled, setFilterDisabled] = useState<boolean>(initialLabState.filterDisabled);
  const [compareMode, setCompareMode] = useState<boolean>(initialLabState.compareMode);
  const [splitPercent, setSplitPercent] = useState<number>(initialLabState.splitPercent);
  const [customPhoto, setCustomPhoto] = useState<{ url: string; name: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<
    'png' | 'ascii-copied' | 'ascii-saved' | null
  >(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const isDraggingSplitRef = useRef<boolean>(false);

  const updateSplitFromClientX = (clientX: number, el: HTMLDivElement) => {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
    setSplitPercent(pct);
  };

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const specimenY = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const sealRotate = useTransform(scrollYProgress, [0, 1], [0, 140]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const search = serializeLabSearchState(
      { algorithm, contrast, filterDisabled, compareMode, splitPercent },
      window.location.search
    );
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${search}${window.location.hash}`
    );
  }, [algorithm, contrast, filterDisabled, compareMode, splitPercent]);

  const showStatusBrief = (status: 'png' | 'ascii-copied' | 'ascii-saved') => {
    setExportStatus(status);
    setTimeout(() => {
      setExportStatus((prev) => (prev === status ? null : prev));
    }, 2000);
  };

  const handleSelectedFile = (file: File | null | undefined) => {
    if (!file) return;
    setUploadError(null);

    const hasImageMime = file.type ? file.type.startsWith('image/') : /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(file.name);
    if (!hasImageMime) {
      setUploadError(copy.controls.invalidTypeError);
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(copy.controls.fileTooLargeError);
      return;
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    const blobUrl = URL.createObjectURL(file);
    objectUrlRef.current = blobUrl;
    setCustomPhoto({ url: blobUrl, name: file.name });
  };

  const handleResetPhoto = () => {
    setUploadError(null);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setCustomPhoto(null);
  };

  const handleDownloadPng = () => {
    const dataUrl = canvasHandleRef.current?.exportPngDataUrl();
    if (!dataUrl) return;
    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = `otzuki-${algorithm}.png`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    showStatusBrief('png');
  };

  const handleCopyAscii = () => {
    const ascii = canvasHandleRef.current?.exportAsciiText(92);
    if (!ascii) return;
    showStatusBrief('ascii-copied');

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(ascii).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = ascii;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch {
          // Ignore fallback errors
        }
        document.body.removeChild(ta);
      });
    }
  };

  const handleSaveAsciiTxt = () => {
    const ascii = canvasHandleRef.current?.exportAsciiText(96);
    if (!ascii) return;
    const blob = new Blob([ascii], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `otzuki-ascii.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    showStatusBrief('ascii-saved');
  };

  const activeMeta =
    copy.algorithms.find((a) => a.id === algorithm) ?? copy.algorithms[0];
  const activeSrc = customPhoto ? customPhoto.url : DEFAULT_LAB_IMAGE;
  const activeAlt = customPhoto ? copy.customAlt : copy.defaultAlt;

  return (
    <section
      id="lab"
      ref={sectionRef}
      className="relative scroll-mt-24 py-20 md:py-28 border-t border-[#101915]/12 dark:border-[#ECF4EF]/12 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 space-y-12">
        {/* Section Heading + Rotating Botanical Rosette Seal */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3 max-w-xl"
          >
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
              <HellenicFloralMark className="w-4 h-4 text-[#6746C4] dark:text-[#C5AEFF]" />
              <span>{copy.eyebrow}</span>
            </div>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl md:text-[2.35rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#0E1A15] dark:text-[#ECF4EF]">
              {copy.title}
            </h2>
            <p className="text-sm md:text-[15px] text-[#0E1A15]/74 dark:text-[#ECF4EF]/74 leading-relaxed">
              {copy.subtitle}
            </p>
          </motion.div>

          {/* Scroll-driven + Slow Spinning Rosette */}
          <motion.div
            style={{ rotate: sealRotate }}
            className="hidden sm:flex items-center justify-center w-22 h-22 shrink-0"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 100 100"
              className="w-22 h-22 text-[#147D5B]/80 dark:text-[#6CE6BC]/80 animate-[spin_28s_linear_infinite]"
            >
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
                strokeDasharray="3 4"
              />
              <path
                d="M50 10 C56 26, 74 44, 90 50 C74 56, 56 74, 50 90 C44 74, 26 56, 10 50 C26 44, 44 26, 50 10 Z"
                fill="none"
                stroke="#C5AEFF"
                strokeWidth="1.2"
              />
              <path
                d="M22 22 C36 32, 64 32, 78 22 C68 36, 68 64, 78 78 C64 68, 36 68, 22 78 C32 64, 32 36, 22 22 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                opacity="0.65"
              />
              <circle cx="50" cy="50" r="14" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="50" cy="50" r="4" fill="#C5AEFF" />
            </svg>
          </motion.div>
        </div>

        {/* Interactive Lab Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left 7 Cols: Live Interactive Kernel Specimen */}
          <motion.div style={{ y: specimenY }} className="lg:col-span-7">
            <ZeroGravityCard
              tiltMax={3}
              liftY={-6}
              accentTone="mint-iris"
              className="h-full border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 flex flex-col justify-between"
            >
              {/* Top Filter, Mode & Contrast Strip */}
              <div className="relative z-20 p-4 md:p-5 border-b border-[#101915]/14 dark:border-[#ECF4EF]/14 space-y-3">
                <div
                  className="flex flex-wrap items-center gap-1.5"
                  role="group"
                  aria-label={copy.algoAria}
                >
                  {copy.algorithms.map((algo) => {
                    const active = !filterDisabled && algorithm === algo.id;
                    return (
                      <button
                        key={algo.id}
                        type="button"
                        onClick={() => {
                          setAlgorithm(algo.id);
                          setFilterDisabled(false);
                        }}
                        aria-pressed={active}
                        className={`btn-notched font-display-arch px-3.5 py-2 min-h-11 text-[11px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC] ${
                          active
                            ? 'bg-[#54D1A3] dark:bg-[#6CE6BC] text-[#071610] font-semibold'
                            : 'border border-[#147D5B]/25 dark:border-[#6CE6BC]/25 bg-[#F4F7F5] dark:bg-[#070C0A] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 hover:border-[#6746C4] dark:hover:border-[#C5AEFF]'
                        }`}
                      >
                        {algo.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setFilterDisabled((prev) => {
                          const next = !prev;
                          if (next) setCompareMode(false);
                          return next;
                        });
                      }}
                      aria-pressed={filterDisabled}
                      data-testid="lab-toggle-filter-off"
                      className={`btn-notched font-display-arch inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 text-[11px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF] ${
                        filterDisabled
                          ? 'bg-[#C5AEFF] text-[#140B2E] font-semibold'
                          : 'border border-[#6746C4]/30 dark:border-[#C5AEFF]/30 bg-[#F4F7F5] dark:bg-[#070C0A] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 hover:border-[#6746C4] dark:hover:border-[#C5AEFF]'
                      }`}
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{copy.controls.filterOffBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCompareMode((prev) => {
                          const next = !prev;
                          if (next) setFilterDisabled(false);
                          return next;
                        });
                      }}
                      aria-pressed={compareMode && !filterDisabled}
                      data-testid="lab-toggle-compare"
                      className={`btn-notched font-display-arch inline-flex items-center gap-1.5 px-3 py-1.5 min-h-11 text-[11px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC] ${
                        compareMode && !filterDisabled
                          ? 'bg-[#C5AEFF] text-[#140B2E] font-semibold'
                          : 'border border-[#6746C4]/30 dark:border-[#C5AEFF]/30 bg-[#F4F7F5] dark:bg-[#070C0A] text-[#0E1A15]/78 dark:text-[#ECF4EF]/78 hover:border-[#147D5B] dark:hover:border-[#6CE6BC]'
                      }`}
                    >
                      <MoveHorizontal className="w-3.5 h-3.5" />
                      <span>{copy.controls.compareBtn}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <SlidersHorizontal
                      className="w-3.5 h-3.5 text-[#6746C4] dark:text-[#C5AEFF]"
                      aria-hidden="true"
                    />
                    <label
                      htmlFor="lab-contrast-slider"
                      className="font-mono-code text-xs text-[#0E1A15]/75 dark:text-[#ECF4EF]/75 whitespace-nowrap"
                    >
                      {copy.contrastLabel} {contrast.toFixed(2)}
                    </label>
                    <input
                      id="lab-contrast-slider"
                      type="range"
                      min="0.9"
                      max="1.6"
                      step="0.01"
                      value={contrast}
                      disabled={filterDisabled}
                      onChange={(e) => setContrast(parseFloat(e.target.value))}
                      className="w-24 sm:w-28 accent-[#147D5B] dark:accent-[#6CE6BC] cursor-pointer disabled:opacity-45"
                    />
                  </div>
                </div>
              </div>

              {/* Interactive Canvas + Split Comparison + Drag-and-Drop Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  handleSelectedFile(e.dataTransfer.files?.[0]);
                }}
                onPointerDown={(e) => {
                  if (!compareMode || filterDisabled) return;
                  isDraggingSplitRef.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  updateSplitFromClientX(e.clientX, e.currentTarget);
                }}
                onPointerMove={(e) => {
                  if (!compareMode || filterDisabled || !isDraggingSplitRef.current) return;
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
                data-testid="lab-stage"
                data-filter-disabled={filterDisabled ? 'true' : 'false'}
                data-compare-mode={compareMode && !filterDisabled ? 'true' : 'false'}
                className={`relative z-20 aspect-[16/10] bg-[#101C16] overflow-hidden select-none ${
                  compareMode && !filterDisabled ? 'cursor-ew-resize touch-none' : ''
                }`}
              >
                {/* Keep DitheredMediaCanvas mounted inside z-0 isolate so exports remain active */}
                <div className="absolute inset-0 z-0 isolate">
                  <DitheredMediaCanvas
                    ref={canvasHandleRef}
                    src={activeSrc}
                    alt={activeAlt}
                    isDark={isDark}
                    seed={77}
                    algorithm={algorithm}
                    contrastBoost={contrast}
                    mode={compareMode || filterDisabled ? 'dither-only' : 'interactive-lens'}
                    onImageError={() => {
                      setUploadError(copy.controls.loadError);
                      handleResetPhoto();
                    }}
                  />
                </div>

                {/* Unfiltered Raw Photo Overlay */}
                {filterDisabled && (
                  <>
                    <img
                      src={activeSrc}
                      alt={activeAlt}
                      referrerPolicy="no-referrer"
                      draggable={false}
                      data-testid="lab-raw-image"
                      className="absolute inset-0 z-10 w-full h-full object-cover"
                    />
                    <span className="pointer-events-none absolute bottom-3 left-3 z-20 text-[11px] font-mono-code text-[#ECF4EF] bg-[#070C0A]/82 backdrop-blur-xs border border-[#C5AEFF]/45 px-2.5 py-1">
                      {copy.controls.originalBadge}
                    </span>
                  </>
                )}

                {/* Original vs Filter Interactive Split Comparison */}
                {!filterDisabled && compareMode && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-0 z-10"
                      style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
                      data-testid="lab-compare-clip"
                    >
                      <img
                        src={activeSrc}
                        alt={activeAlt}
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {splitPercent >= 18 && (
                      <span className="pointer-events-none absolute bottom-3 left-3 z-20 text-[11px] font-mono-code text-[#ECF4EF] bg-[#070C0A]/82 backdrop-blur-xs px-2.5 py-1">
                        {copy.controls.originalBadge}
                      </span>
                    )}
                    {splitPercent <= 82 && (
                      <span className="pointer-events-none absolute bottom-3 right-3 z-20 text-[11px] font-mono-code text-[#6CE6BC] bg-[#070C0A]/82 backdrop-blur-xs px-2.5 py-1">
                        {activeMeta.label}
                      </span>
                    )}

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
                  </>
                )}

                {customPhoto && (
                  <div
                    data-testid="lab-custom-filename"
                    className="pointer-events-none absolute top-3 left-3 z-20 max-w-[75%] truncate bg-[#070C0A]/82 backdrop-blur-xs border border-[#6CE6BC]/50 px-2.5 py-1 font-mono-code text-[11px] text-[#6CE6BC]"
                  >
                    {copy.controls.uploadedLabel} · {customPhoto.name}
                  </div>
                )}

                {isDragOver && (
                  <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#070C0A]/80 border-2 border-dashed border-[#6CE6BC]">
                    <span className="font-mono-code text-xs text-[#6CE6BC] px-4 py-2 bg-[#0D1512] border border-[#6CE6BC]/60">
                      {copy.controls.dropHint}
                    </span>
                  </div>
                )}
              </div>

              {/* Split Scrub Bar when Compare Mode Active */}
              {!filterDisabled && compareMode && (
                <div className="relative z-20 px-4 md:px-5 py-3 border-t border-[#101915]/14 dark:border-[#ECF4EF]/14 bg-[#F4F7F5]/75 dark:bg-[#070C0A]/65 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-code text-[11px] text-[#0E1A15]/80 dark:text-[#ECF4EF]/80">
                    {copy.controls.originalBadge} {splitPercent}% · {activeMeta.label}{' '}
                    {100 - splitPercent}%
                  </span>
                  <input
                    id="lab-compare-slider"
                    data-testid="lab-compare-slider"
                    aria-label={copy.controls.compareAria}
                    type="range"
                    min="0"
                    max="100"
                    value={splitPercent}
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    className="w-full sm:w-52 accent-[#C5AEFF] cursor-pointer"
                  />
                </div>
              )}

              {/* Bottom Algorithm Note + Upload / Export Action Bar */}
              <div className="relative z-20 p-4 md:px-5 border-t border-[#101915]/14 dark:border-[#ECF4EF]/14 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <span className="text-[#0E1A15]/75 dark:text-[#ECF4EF]/75">
                    {filterDisabled ? copy.controls.filterOffNote : activeMeta.note}
                  </span>
                  <span className="font-mono-code text-[#6746C4] dark:text-[#C5AEFF] whitespace-nowrap shrink-0">
                    {compareMode && !filterDisabled
                      ? `${copy.controls.originalBadge} ↔ ${activeMeta.label}`
                      : copy.hoverHint}
                  </span>
                </div>

                {uploadError && (
                  <p
                    role="alert"
                    data-testid="lab-upload-error"
                    className="text-xs font-mono-code text-[#6746C4] dark:text-[#C5AEFF]"
                  >
                    {uploadError}
                  </p>
                )}

                <div className="pt-2 border-t border-[#101915]/10 dark:border-[#ECF4EF]/10 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/*"
                      onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                      aria-label={copy.controls.uploadBtn}
                      data-testid="lab-photo-upload-input"
                      className="sr-only"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="lab-upload-button"
                      className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-3.5 py-2 min-h-11 border border-[#6746C4]/40 dark:border-[#C5AEFF]/40 bg-[#C5AEFF]/14 hover:bg-[#C5AEFF]/24 text-[11px] font-semibold text-[#0E1A15] dark:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF]"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#6746C4] dark:text-[#C5AEFF]" />
                      <span>
                        {customPhoto ? copy.controls.replaceBtn : copy.controls.uploadBtn}
                      </span>
                    </button>

                    {customPhoto && (
                      <button
                        type="button"
                        onClick={handleResetPhoto}
                        data-testid="lab-reset-button"
                        className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-3 py-2 min-h-11 border border-[#101915]/20 dark:border-[#ECF4EF]/20 bg-[#F4F7F5] dark:bg-[#070C0A] hover:border-[#6CE6BC] text-[11px] font-medium text-[#0E1A15]/80 dark:text-[#ECF4EF]/80 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{copy.controls.resetBtn}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadPng}
                      data-testid="lab-download-png"
                      className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-3.5 py-2 min-h-11 bg-[#58D5A7] hover:bg-[#42C595] dark:bg-[#6CE6BC] dark:hover:bg-[#56DBB0] text-[#071610] text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF]"
                    >
                      {exportStatus === 'png' ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>{copy.controls.statusPng}</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>{copy.controls.downloadPng}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyAscii}
                      data-testid="lab-copy-ascii"
                      className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-3 py-2 min-h-11 border border-[#147D5B]/35 dark:border-[#6CE6BC]/35 bg-[#F4F7F5] dark:bg-[#070C0A] hover:border-[#147D5B] dark:hover:border-[#6CE6BC] text-[11px] font-medium text-[#0E1A15] dark:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#147D5B] dark:focus-visible:ring-[#6CE6BC]"
                    >
                      {exportStatus === 'ascii-copied' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC]" />
                          <span>{copy.controls.statusAsciiCopied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#147D5B] dark:text-[#6CE6BC]" />
                          <span>{copy.controls.copyAscii}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleSaveAsciiTxt}
                      data-testid="lab-save-ascii"
                      className="btn-notched font-display-arch inline-flex items-center gap-1.5 px-3 py-2 min-h-11 border border-[#6746C4]/35 dark:border-[#C5AEFF]/35 bg-[#F4F7F5] dark:bg-[#070C0A] hover:border-[#6746C4] dark:hover:border-[#C5AEFF] text-[11px] font-medium text-[#0E1A15] dark:text-[#ECF4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6746C4] dark:focus-visible:ring-[#C5AEFF]"
                    >
                      {exportStatus === 'ascii-saved' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#6746C4] dark:text-[#C5AEFF]" />
                          <span>{copy.controls.statusAsciiSaved}</span>
                        </>
                      ) : (
                        <>
                          <FileText className="w-3.5 h-3.5 text-[#6746C4] dark:text-[#C5AEFF]" />
                          <span>{copy.controls.saveAsciiTxt}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </ZeroGravityCard>
          </motion.div>

          {/* Right 5 Cols: Pipeline Feature Cards */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {copy.pipeline.map((item, idx) => {
              const isPurple = idx % 2 === 1;
              return (
                <motion.div
                  key={item.index}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <ZeroGravityCard
                    tiltMax={5}
                    liftY={-7}
                    accentTone="mint-iris"
                    className={`h-full border border-[#101915]/20 dark:border-[#ECF4EF]/20 border-t-2 ${
                      isPurple
                        ? 'border-t-[#6746C4] dark:border-t-[#C5AEFF]'
                        : 'border-t-[#147D5B] dark:border-t-[#6CE6BC]'
                    } bg-[#FAFDFB]/95 dark:bg-[#0D1512]/95 p-5 md:p-6 flex flex-col justify-between gap-2`}
                  >
                    <div className="relative z-20 flex items-center justify-between gap-4">
                      <span
                        className={`font-mono-code text-xs ${
                          isPurple
                            ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                            : 'text-[#147D5B] dark:text-[#6CE6BC]'
                        }`}
                      >
                        {item.index}
                      </span>
                      <HellenicFloralMark
                        className={`w-3.5 h-3.5 group-hover:rotate-45 transition-transform duration-300 ${
                          isPurple
                            ? 'text-[#6746C4] dark:text-[#C5AEFF]'
                            : 'text-[#147D5B] dark:text-[#6CE6BC]'
                        }`}
                      />
                    </div>
                    <h3 className="relative z-20 font-serif-editorial text-lg md:text-[1.2rem] font-semibold leading-[1.15] tracking-[-0.02em] text-[#0E1A15] dark:text-[#ECF4EF]">
                      {item.title}
                    </h3>
                    <p className="relative z-20 text-xs sm:text-sm text-[#0E1A15]/72 dark:text-[#ECF4EF]/72 leading-relaxed">
                      {item.detail}
                    </p>
                  </ZeroGravityCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
