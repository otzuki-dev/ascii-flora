import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  applyAtkinsonDither,
  applyBayer8Dither,
  applyBlueNoiseDither,
  applyFloydSteinbergDither,
  DitherAlgorithm,
  normalizePhotoLuminance,
  renderAsciiTextFromGrid,
  samplePhotoAsciiCell,
} from '../utils/imageDitherEngine';

export interface DitherCanvasHandle {
  exportPngDataUrl: () => string | null;
  exportAsciiText: (cols?: number) => string | null;
}

interface DitheredMediaCanvasProps {
  src: string;
  alt: string;
  isDark: boolean;
  seed?: number;
  mode?: 'interactive-lens' | 'dither-only';
  algorithm?: DitherAlgorithm;
  contrastBoost?: number;
  paused?: boolean;
  onImageError?: () => void;
  className?: string;
}

const SOURCE_GRID_WORKER_SOURCE = `
self.onmessage = async (event) => {
  const job = event.data;
  try {
    const response = await fetch(job.src);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob, {
      resizeWidth: job.sampleW,
      resizeHeight: job.sampleH,
      resizeQuality: 'medium',
    });
    const canvas = new OffscreenCanvas(job.sampleW, job.sampleH);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('no 2d context');
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const rgba = context.getImageData(0, 0, job.sampleW, job.sampleH).data;
    const lums = new Float32Array(job.sampleW * job.sampleH);
    for (let i = 0; i < lums.length; i++) {
      const lum = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
      lums[i] = Math.min(1, Math.pow(lum, 0.86));
    }
    self.postMessage({ id: job.id, data: lums.buffer }, [lums.buffer]);
  } catch (error) {
    self.postMessage({ id: job.id, error: String(error) });
  }
};
`;

let sourceGridWorker: Worker | null = null;
let sourceGridWorkerUrl: string | null = null;
let sourceGridJobId = 0;
const pendingSourceGridJobs = new Map<
  number,
  { resolve: (data: Float32Array) => void; reject: (error: Error) => void }
>();

const resetSourceGridWorker = (error: Error) => {
  for (const job of pendingSourceGridJobs.values()) job.reject(error);
  pendingSourceGridJobs.clear();
  sourceGridWorker?.terminate();
  sourceGridWorker = null;
  if (sourceGridWorkerUrl) URL.revokeObjectURL(sourceGridWorkerUrl);
  sourceGridWorkerUrl = null;
};

const getSourceGridWorker = () => {
  if (sourceGridWorker) return sourceGridWorker;
  sourceGridWorkerUrl = URL.createObjectURL(
    new Blob([SOURCE_GRID_WORKER_SOURCE], { type: 'text/javascript' })
  );
  sourceGridWorker = new Worker(sourceGridWorkerUrl);
  sourceGridWorker.onmessage = (event) => {
    const { id, data, error } = event.data;
    const job = pendingSourceGridJobs.get(id);
    if (!job) return;
    pendingSourceGridJobs.delete(id);
    if (error) job.reject(new Error(error));
    else job.resolve(new Float32Array(data));
  };
  sourceGridWorker.onerror = () => resetSourceGridWorker(new Error('source grid worker failed'));
  return sourceGridWorker;
};

const sampleSourceGrid = (src: string, sampleW: number, sampleH: number) =>
  new Promise<Float32Array>((resolve, reject) => {
    const worker = getSourceGridWorker();
    const id = (sourceGridJobId += 1);
    pendingSourceGridJobs.set(id, { resolve, reject });
    worker.postMessage({ id, src: new URL(src, window.location.href).href, sampleW, sampleH });
  });

const sampleSourceGridOnMain = (
  img: HTMLImageElement,
  sampleW: number,
  sampleH: number
): Float32Array => {
  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const octx = off.getContext('2d');
  const lums = new Float32Array(sampleW * sampleH);
  if (!octx) return lums;
  octx.drawImage(img, 0, 0, sampleW, sampleH);
  const rgba = octx.getImageData(0, 0, sampleW, sampleH).data;
  for (let i = 0; i < lums.length; i++) {
    const lum = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
    lums[i] = Math.min(1, Math.pow(lum, 0.86));
  }
  return lums;
};

/**
 * High-Performance Serpentine Error-Diffusion, Blue-Noise & Optical Aperture Canvas.
 * Uses IntersectionObserver viewport culling, pre-baked offscreen dither buffers,
 * and zero-reflow ResizeObserver caching so hovering opens a silky 60fps lens
 * while idle cards consume near-zero CPU on low-end devices.
 */
export const DitheredMediaCanvas = forwardRef<DitherCanvasHandle, DitheredMediaCanvasProps>(({
  src,
  alt,
  isDark,
  seed = 17,
  mode = 'interactive-lens',
  algorithm = 'atkinson',
  contrastBoost = 1.18,
  paused = false,
  onImageError,
  className = '',
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bakedLayerRef = useRef<HTMLCanvasElement | null>(null);
  const tmpScratchRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const sourceGridRef = useRef<{ w: number; h: number; data: Float32Array } | null>(null);
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 320, h: 200, dpr: 1 });
  const visibleRef = useRef<boolean>(true);
  const needsBakeRef = useRef<boolean>(true);
  const needsDrawRef = useRef<boolean>(true);

  const cachedDitherRef = useRef<{
    key: string;
    gw: number;
    gh: number;
    binary: Uint8Array;
    lums: Float32Array;
  } | null>(null);

  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });

  const propsRef = useRef({ isDark, mode, algorithm, contrastBoost, seed, paused });
  const bakeFnRef = useRef<((targetCanvas: HTMLCanvasElement, w: number, h: number) => boolean) | null>(
    null
  );
  const onImageErrorRef = useRef(onImageError);
  onImageErrorRef.current = onImageError;
  const [imgStatus, setImgStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useImperativeHandle(
    ref,
    () => ({
      exportPngDataUrl: () => {
        const { w, h } = sizeRef.current;
        const aspect = h / Math.max(1, w);
        const exportW = Math.max(w, 1040);
        const exportH = Math.max(160, Math.round(exportW * aspect));
        const outCanvas = document.createElement('canvas');
        outCanvas.width = exportW;
        outCanvas.height = exportH;
        const baked = bakeFnRef.current?.(outCanvas, exportW, exportH);
        if (baked) {
          try {
            return outCanvas.toDataURL('image/png');
          } catch {
            return null;
          }
        }
        if (bakedLayerRef.current && bakedLayerRef.current.width > 0) {
          try {
            return bakedLayerRef.current.toDataURL('image/png');
          } catch {
            return null;
          }
        }
        return null;
      },
      exportAsciiText: (cols = 92) => {
        const grid = sourceGridRef.current;
        if (!grid) return null;
        return renderAsciiTextFromGrid({
          grid: grid.data,
          width: grid.w,
          height: grid.h,
          cols,
          contrast: propsRef.current.contrastBoost,
          floralMode: true,
        });
      },
    }),
    []
  );

  useEffect(() => {
    propsRef.current = { isDark, mode, algorithm, contrastBoost, seed, paused };
    cachedDitherRef.current = null;
    needsBakeRef.current = true;
    needsDrawRef.current = true;
  }, [isDark, mode, algorithm, contrastBoost, seed, paused]);

  useEffect(() => {
    let cancelled = false;
    setImgStatus('loading');
    cachedDitherRef.current = null;
    imgRef.current = null;
    sourceGridRef.current = null;
    needsBakeRef.current = true;
    needsDrawRef.current = true;

    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      const sampleW = 320;
      const sampleH = Math.max(180, Math.round((img.height / Math.max(1, img.width)) * sampleW));
      const applyGrid = (data: Float32Array) => {
        if (cancelled) return;
        sourceGridRef.current = { w: sampleW, h: sampleH, data };
        cachedDitherRef.current = null;
        needsBakeRef.current = true;
        needsDrawRef.current = true;
        setImgStatus('ready');
      };
      sampleSourceGrid(img.src, sampleW, sampleH).then(
        applyGrid,
        () => applyGrid(sampleSourceGridOnMain(img, sampleW, sampleH))
      );
    };
    img.onerror = () => {
      if (!cancelled) {
        setImgStatus('error');
        onImageErrorRef.current?.();
      }
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (!bakedLayerRef.current) {
      bakedLayerRef.current = document.createElement('canvas');
    }

    const syncDimensions = () => {
      // Cap DPR at 1.5 for crisp visuals without excessive 4x mobile pixel fill overhead
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(180, Math.floor(container.clientWidth));
      const h = Math.max(120, Math.floor(container.clientHeight));
      sizeRef.current = { w, h, dpr };
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncDimensions();

    const resizeObs = new ResizeObserver(() => {
      cachedDitherRef.current = null;
      needsBakeRef.current = true;
      needsDrawRef.current = true;
      syncDimensions();
    });
    resizeObs.observe(container);

    const rect = container.getBoundingClientRect();
    visibleRef.current =
      rect.bottom >= -200 && rect.top <= (window.innerHeight || 900) + 220;

    const viewObs = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry?.isIntersecting ?? false;
        if (visibleRef.current) {
          needsDrawRef.current = true;
          scheduleRef.current?.();
        }
      },
      { rootMargin: '220px' }
    );
    viewObs.observe(container);

    const buildDitherBuffer = (
      srcGrid: { w: number; h: number; data: Float32Array },
      boxW: number,
      boxH: number,
      algo: DitherAlgorithm,
      contrast: number
    ) => {
      const pixelGrain = boxW > 520 ? 2.2 : 1.7;
      const gw = Math.max(110, Math.floor(boxW / pixelGrain));
      const gh = Math.max(80, Math.floor(boxH / pixelGrain));

      const imgAspect = srcGrid.w / srcGrid.h;
      const boxAspect = boxW / Math.max(1, boxH);
      let sxStart = 0;
      let sxSpan = 1;
      let syStart = 0;
      let sySpan = 1;

      if (imgAspect > boxAspect) {
        sxSpan = boxAspect / imgAspect;
        sxStart = (1 - sxSpan) * 0.5;
      } else {
        sySpan = imgAspect / boxAspect;
        syStart = (1 - sySpan) * 0.5;
      }

      const fitted = new Float32Array(gw * gh);
      for (let y = 0; y < gh; y++) {
        const ny = y / Math.max(1, gh - 1);
        const gy = Math.min(
          srcGrid.h - 1,
          Math.max(0, Math.floor((syStart + ny * sySpan) * srcGrid.h))
        );
        for (let x = 0; x < gw; x++) {
          const nx = x / Math.max(1, gw - 1);
          const gx = Math.min(
            srcGrid.w - 1,
            Math.max(0, Math.floor((sxStart + nx * sxSpan) * srcGrid.w))
          );
          fitted[y * gw + x] = normalizePhotoLuminance(
            srcGrid.data[gy * srcGrid.w + gx],
            contrast,
            0.04
          );
        }
      }

      const binary =
        algo === 'blue-noise'
          ? applyBlueNoiseDither(fitted, gw, gh)
          : algo === 'floyd-steinberg'
          ? applyFloydSteinbergDither(fitted, gw, gh)
          : algo === 'bayer8'
          ? applyBayer8Dither(fitted, gw, gh)
          : applyAtkinsonDither(fitted, gw, gh);

      return { gw, gh, binary, lums: fitted };
    };

    const bakeIntoCanvas = (
      baked: HTMLCanvasElement,
      srcGrid: { w: number; h: number; data: Float32Array },
      img: HTMLImageElement,
      w: number,
      h: number,
      dark: boolean,
      activeAlgo: DitherAlgorithm,
      contrast: number,
      shimmerTime: number
    ) => {
      const targetW = Math.max(180, Math.round(w));
      const targetH = Math.max(120, Math.round(h));
      if (baked.width !== targetW || baked.height !== targetH) {
        baked.width = targetW;
        baked.height = targetH;
      }
      const bctx = baked.getContext('2d');
      if (!bctx) return;

      if (activeAlgo === 'ascii') {
        bctx.fillStyle = dark ? '#080F0C' : '#F4F7F5';
        bctx.fillRect(0, 0, targetW, targetH);

        bctx.save();
        bctx.globalAlpha = dark ? 0.28 : 0.2;
        const sc = Math.max(targetW / img.width, targetH / img.height);
        const dw = img.width * sc;
        const dh = img.height * sc;
        bctx.drawImage(img, (targetW - dw) * 0.5, (targetH - dh) * 0.5, dw, dh);
        bctx.restore();

        const cellW = targetW > 500 ? 7 : 6;
        const cellH = targetW > 500 ? 10 : 8;
        const cols = Math.ceil(targetW / cellW);
        const rows = Math.ceil(targetH / cellH);

        const imgAspect = srcGrid.w / srcGrid.h;
        const boxAspect = targetW / Math.max(1, targetH);
        let sxStart = 0;
        let sxSpan = 1;
        let syStart = 0;
        let sySpan = 1;
        if (imgAspect > boxAspect) {
          sxSpan = boxAspect / imgAspect;
          sxStart = (1 - sxSpan) * 0.5;
        } else {
          sySpan = imgAspect / boxAspect;
          syStart = (1 - sySpan) * 0.5;
        }

        const fitted = new Float32Array(cols * rows);
        for (let r = 0; r < rows; r++) {
          const ny = r / Math.max(1, rows - 1);
          const gy = Math.min(
            srcGrid.h - 1,
            Math.max(0, Math.floor((syStart + ny * sySpan) * srcGrid.h))
          );
          for (let c = 0; c < cols; c++) {
            const nx = c / Math.max(1, cols - 1);
            const gx = Math.min(
              srcGrid.w - 1,
              Math.max(0, Math.floor((sxStart + nx * sxSpan) * srcGrid.w))
            );
            fitted[r * cols + c] = normalizePhotoLuminance(
              srcGrid.data[gy * srcGrid.w + gx],
              contrast,
              0.04
            );
          }
        }

        bctx.font = `600 ${cellW + 1}px "JetBrains Mono", monospace`;
        bctx.textBaseline = 'middle';
        bctx.textAlign = 'center';

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cell = samplePhotoAsciiCell({
              grid: fitted,
              width: cols,
              height: rows,
              x: c,
              y: r,
              time: shimmerTime,
              edgeSensitivity: 0.22,
              floralMode: true,
            });
            if (cell.glyph === ' ') continue;
            const hash = ((c * 31337) ^ (r * 7919)) & 255;
            if (cell.isAccent) {
              bctx.fillStyle =
                hash < 95
                  ? dark
                    ? '#F2B5D4'
                    : '#B85A8A'
                  : dark
                  ? '#C5AEFF'
                  : '#6746C4';
            } else {
              bctx.fillStyle = dark
                ? `rgba(108, 230, 188, ${(0.36 + cell.lum * 0.6).toFixed(2)})`
                : `rgba(20, 125, 91, ${(0.36 + cell.lum * 0.6).toFixed(2)})`;
            }
            bctx.fillText(cell.glyph, c * cellW + cellW * 0.5, r * cellH + cellH * 0.5);
          }
        }
        return;
      }

      // Draw crisp backing photograph + stipple dither layer once into baked canvas
      bctx.clearRect(0, 0, targetW, targetH);
      const scale = Math.max(targetW / img.width, targetH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      bctx.imageSmoothingEnabled = true;
      bctx.drawImage(img, (targetW - dw) * 0.5, (targetH - dh) * 0.5, dw, dh);

      const cacheKey = `${targetW}x${targetH}-${activeAlgo}-${contrast.toFixed(2)}`;
      if (!cachedDitherRef.current || cachedDitherRef.current.key !== cacheKey) {
        const built = buildDitherBuffer(srcGrid, targetW, targetH, activeAlgo, contrast);
        cachedDitherRef.current = { key: cacheKey, ...built };
      }

      const cached = cachedDitherRef.current;
      if (!tmpScratchRef.current) {
        tmpScratchRef.current = document.createElement('canvas');
      }
      const tmp = tmpScratchRef.current;
      if (tmp.width !== cached.gw || tmp.height !== cached.gh) {
        tmp.width = cached.gw;
        tmp.height = cached.gh;
      }
      const tctx = tmp.getContext('2d');
      if (!tctx) return;

      const imgData = tctx.createImageData(cached.gw, cached.gh);
      const pixels = imgData.data;

      const bgR = dark ? 8 : 243;
      const bgG = dark ? 15 : 247;
      const bgB = dark ? 12 : 245;

      const inkR = dark ? 236 : 16;
      const inkG = dark ? 245 : 32;
      const inkB = dark ? 239 : 26;

      const accZelyonka = dark ? [108, 230, 188] : [20, 125, 91];
      const accPurple = dark ? [197, 174, 255] : [103, 70, 196];
      const accRose = dark ? [242, 181, 212] : [184, 90, 138];

      const bgAlpha = activeAlgo === 'blue-noise' ? 142 : 162;
      const inkAlpha = activeAlgo === 'blue-noise' ? 196 : 218;

      for (let y = 0; y < cached.gh; y++) {
        for (let x = 0; x < cached.gw; x++) {
          const i = y * cached.gw + x;
          const p = i * 4;
          const bit = cached.binary[i];
          const isInkDot = dark ? bit === 1 : bit === 0;

          if (!isInkDot) {
            pixels[p] = bgR;
            pixels[p + 1] = bgG;
            pixels[p + 2] = bgB;
            pixels[p + 3] = bgAlpha;
          } else {
            const cellHash = ((x * 73856093) ^ (y * 19349663)) & 255;
            const lum = cached.lums[i];
            const shimmerSeed = Math.sin(cellHash * 0.14 + shimmerTime * 1.15);

            if (lum > 0.72 && cellHash < 30 && shimmerSeed > 0.25) {
              pixels[p] = accRose[0];
              pixels[p + 1] = accRose[1];
              pixels[p + 2] = accRose[2];
            } else if (lum > 0.48 && cellHash >= 30 && cellHash < 88 && shimmerSeed > 0.14) {
              pixels[p] = accPurple[0];
              pixels[p + 1] = accPurple[1];
              pixels[p + 2] = accPurple[2];
            } else if (lum > 0.36 && cellHash > 205 && shimmerSeed > 0.15) {
              pixels[p] = accZelyonka[0];
              pixels[p + 1] = accZelyonka[1];
              pixels[p + 2] = accZelyonka[2];
            } else {
              pixels[p] = inkR;
              pixels[p + 1] = inkG;
              pixels[p + 2] = inkB;
            }
            pixels[p + 3] = inkAlpha;
          }
        }
      }

      tctx.putImageData(imgData, 0, 0);
      bctx.imageSmoothingEnabled = false;
      bctx.drawImage(tmp, 0, 0, targetW, targetH);
    };

    let rafId = 0;
    const shimmerTime = seed * 0.4;

    bakeFnRef.current = (targetCanvas: HTMLCanvasElement, exportW: number, exportH: number) => {
      const srcGrid = sourceGridRef.current;
      const img = imgRef.current;
      if (!srcGrid || !img) return false;
      const { isDark: dark, algorithm: activeAlgo, contrastBoost: contrast } = propsRef.current;
      bakeIntoCanvas(
        targetCanvas,
        srcGrid,
        img,
        exportW,
        exportH,
        dark,
        activeAlgo,
        contrast,
        shimmerTime
      );
      return true;
    };

    const renderFrame = () => {
      rafId = 0;

      if (document.hidden || !visibleRef.current || propsRef.current.paused) {
        return;
      }

      const srcGrid = sourceGridRef.current;
      const img = imgRef.current;
      if (!srcGrid || !img) return;

      const {
        isDark: dark,
        mode: activeMode,
        algorithm: activeAlgo,
        contrastBoost: contrast,
      } = propsRef.current;
      const { w, h } = sizeRef.current;

      if (needsBakeRef.current && bakedLayerRef.current) {
        bakeIntoCanvas(
          bakedLayerRef.current,
          srcGrid,
          img,
          w,
          h,
          dark,
          activeAlgo,
          contrast,
          shimmerTime
        );
        needsBakeRef.current = false;
        needsDrawRef.current = true;
      }

      if (!needsDrawRef.current && !pointerRef.current.active) {
        return;
      }

      needsDrawRef.current = false;

      // 1. Fast GPU blit of baked dithered canvas
      ctx.clearRect(0, 0, w, h);
      if (bakedLayerRef.current) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(bakedLayerRef.current, 0, 0, w, h);
      }

      // 2. Silky 60fps Optical Lens on Hover (ZERO pixel array math!)
      if (activeMode === 'interactive-lens' && pointerRef.current.active) {
        const lx = pointerRef.current.x * w;
        const ly = pointerRef.current.y * h;
        const radius = Math.min(w, h) * 0.34;

        ctx.save();
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.clip();

        const scale = Math.max(w / img.width, h / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
        ctx.restore();

        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? '#6CE6BC' : '#147D5B';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(lx, ly, radius - 4, 0, Math.PI * 2);
        ctx.strokeStyle = dark ? 'rgba(197, 174, 255, 0.8)' : 'rgba(103, 70, 196, 0.8)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(lx - 8, ly);
        ctx.lineTo(lx + 8, ly);
        ctx.moveTo(lx, ly - 8);
        ctx.lineTo(lx, ly + 8);
        ctx.strokeStyle = dark ? '#F2B5D4' : '#B85A8A';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }
    };

    const scheduleRender = () => {
      if (rafId === 0) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    scheduleRef.current = scheduleRender;
    scheduleRender();

    return () => {
      scheduleRef.current = null;
      bakeFnRef.current = null;
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
      }
      resizeObs.disconnect();
      viewObs.disconnect();
    };
  }, [seed]);

  const scheduleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    scheduleRef.current?.();
  }, [isDark, mode, algorithm, contrastBoost, paused, imgStatus]);

  return (
    <div
      ref={containerRef}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
          y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
          active: true,
        };
        needsDrawRef.current = true;
        scheduleRef.current?.();
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        needsDrawRef.current = true;
        scheduleRef.current?.();
      }}
      className={`relative w-full h-full overflow-hidden bg-[#E9EFEA] dark:bg-[#0D1612] ${className}`}
      role="img"
      aria-label={alt}
      data-image-status={imgStatus}
      data-dither-algo={algorithm}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover opacity-100 pointer-events-none select-none"
      />
      <canvas ref={canvasRef} className="relative z-10 block w-full h-full" />
    </div>
  );
});

DitheredMediaCanvas.displayName = 'DitheredMediaCanvas';
