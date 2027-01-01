import React, { useEffect, useRef } from 'react';
import { AsciiRipple } from '../utils/asciiField';
import { assetUrl } from '../utils/assetUrl';
import {
  classifyMeadowPixel,
  classifyUpwardFloralSilhouette,
  normalizePhotoLuminance,
} from '../utils/imageDitherEngine';

interface DitherAsciiStageProps {
  isDark: boolean;
  className?: string;
  paused?: boolean;
  onLoadProgress?: (loaded: number, total: number) => void;
}

type StageSceneMode = 'upward-cosmos' | 'meadow' | 'floral';
type StageSceneFit = 'cover' | 'contain';

interface StageSceneConfig {
  src: string;
  mode: StageSceneMode;
  fit?: StageSceneFit;
  detail?: 'bust';
  cropInset?: { left: number; top: number; right: number; bottom: number };
}

interface LoadedPhotoGrid {
  w: number;
  h: number;
  data: Float32Array;
  blossom: Float32Array;
  toneGrid: Uint8Array; // 0=zelyonka, 1=purple, 2=rose, 3=cloud/champagne
  mode: StageSceneMode;
  fit: StageSceneFit;
  detail?: 'bust';
}

interface FloatingPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  glyph: string;
  tone: 'purple' | 'rose' | 'zelyonka';
}

const STAGE_SCENES: StageSceneConfig[] = [
  {
    src: assetUrl('/assets/aistudio/cosmos_bloom_plate.png'),
    mode: 'upward-cosmos',
  },
  {
    src: assetUrl('/src/assets/images/hero_poppy_flower_sky_1797081397169.jpg'),
    mode: 'meadow',
  },
  {
    src: assetUrl('/src/assets/images/hero_greek_floral_bust_1797003866019.jpg'),
    mode: 'floral',
    fit: 'contain',
    detail: 'bust',
  },
  {
    src: assetUrl('/src/assets/images/lab_greek_floral_atrium_1797003865685.jpg'),
    mode: 'floral',
  },
];

export const STAGE_SCENE_COUNT = STAGE_SCENES.length;

// Decode, crop, resize and rasterize scene photos off the main thread so site loading cannot stall the loader.
const STAGE_PHOTO_WORKER_SOURCE = `
self.onmessage = async (event) => {
  const job = event.data;
  try {
    const response = await fetch(job.src);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const blob = await response.blob();
    const bitmap = await createImageBitmap(blob, job.sx, job.sy, job.sw, job.sh, {
      resizeWidth: job.sampleW,
      resizeHeight: job.sampleH,
      resizeQuality: 'medium',
    });
    const canvas = new OffscreenCanvas(job.sampleW, job.sampleH);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('no 2d context');
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const image = context.getImageData(0, 0, job.sampleW, job.sampleH);
    self.postMessage(
      { index: job.index, sampleW: job.sampleW, sampleH: job.sampleH, data: image.data.buffer },
      [image.data.buffer]
    );
  } catch (error) {
    self.postMessage({ index: job.index, error: String(error) });
  }
};
`;

// One discrete backdrop per section: cosmos only in hero, poppy meadow in slides/lab, atrium in works, floral bust in notes/approach/contact.
const SECTION_SCENES: Array<{ id: string; scene: number }> = [
  { id: 'slides', scene: 0 },
  { id: 'lab', scene: 1 },
  { id: 'works', scene: 1 },
  { id: 'notes', scene: 3 },
  { id: 'approach', scene: 2 },
  { id: 'contact', scene: 2 },
];
const SCENE_SWITCH_PROBE = 0.36;
const ANIMATION_FRAME_MS = 110;

const PETAL_GLYPHS = ['✿', '✦', '*', '✽', '·'] as const;
const ATLAS_GLYPHS = [
  '.',
  ',',
  ':',
  ';',
  '+',
  'o',
  '*',
  'O',
  '0',
  '#',
  '@',
  '✿',
  '|',
  '-',
  '\\',
  '/',
  '·',
  '✦',
  '✽',
] as const;

const GLYPH_INDEX = new Map<string, number>(ATLAS_GLYPHS.map((g, i) => [g, i]));

interface GlyphAtlas {
  cellW: number;
  cellH: number;
  padW: number;
  padH: number;
  dpr: number;
  dark: boolean;
  glyphCount: number;
  // Sparse per-tile ink lists built once from the rasterized glyph atlas canvas.
  tileStart: Int32Array;
  inkX: Int16Array;
  inkY: Int16Array;
  inkRgba: Uint8Array;
}

function compositeInkPixel(
  dest: Uint8ClampedArray,
  di: number,
  ink: Uint8Array,
  si: number,
  sa: number
): void {
  const da = dest[di + 3];
  if (da === 0) {
    dest[di] = ink[si];
    dest[di + 1] = ink[si + 1];
    dest[di + 2] = ink[si + 2];
    dest[di + 3] = sa;
    return;
  }
  // Source-over on unpremultiplied RGBA (same blending as drawImage).
  const weightDst = da * (255 - sa);
  const denom = sa * 255 + weightDst;
  dest[di] = (ink[si] * sa * 255 + dest[di] * weightDst) / denom;
  dest[di + 1] = (ink[si + 1] * sa * 255 + dest[di + 1] * weightDst) / denom;
  dest[di + 2] = (ink[si + 2] * sa * 255 + dest[di + 2] * weightDst) / denom;
  dest[di + 3] = denom / 255;
}

function blitAtlasTile(
  atlas: GlyphAtlas,
  dest: Uint8ClampedArray,
  width: number,
  height: number,
  tileIndex: number,
  destX: number,
  destY: number
): void {
  const start = atlas.tileStart[tileIndex];
  const end = atlas.tileStart[tileIndex + 1];
  const inkX = atlas.inkX;
  const inkY = atlas.inkY;
  const ink = atlas.inkRgba;
  if (
    destX >= 0 &&
    destY >= 0 &&
    destX + atlas.padW <= width &&
    destY + atlas.padH <= height
  ) {
    for (let k = start; k < end; k++) {
      const di = ((destY + inkY[k]) * width + destX + inkX[k]) * 4;
      const si = k * 4;
      compositeInkPixel(dest, di, ink, si, ink[si + 3]);
    }
    return;
  }
  for (let k = start; k < end; k++) {
    const x = destX + inkX[k];
    const y = destY + inkY[k];
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const di = (y * width + x) * 4;
    const si = k * 4;
    compositeInkPixel(dest, di, ink, si, ink[si + 3]);
  }
}

const PROCESS_ROWS_PER_CHUNK = 12;
const SMOOTH_ROWS_PER_CHUNK = 4;
const yieldToMain = () => new Promise<void>((resolve) => window.setTimeout(resolve, 0));

const smoothStippleGrid = async (
  lums: Float32Array,
  blossom: Float32Array,
  toneGrid: Uint8Array,
  width: number,
  height: number
) => {
  const size = width * height;
  const nextLums = new Float32Array(size);
  const nextBlossom = new Float32Array(size);
  const nextTone = new Uint8Array(size);

  let y = 0;
  while (y < height) {
    const endY = Math.min(height, y + SMOOTH_ROWS_PER_CHUNK);
    for (; y < endY; y++) {
      const yUp = y > 0 ? y - 1 : 0;
    const yDown = y < height - 1 ? y + 1 : height - 1;
    for (let x = 0; x < width; x++) {
      const xLeft = x > 0 ? x - 1 : 0;
      const xRight = x < width - 1 ? x + 1 : width - 1;
      let lum = 0;
      let bl = 0;
      let wsum = 0;
      let w0 = 0;
      let w1 = 0;
      let w2 = 0;
      let w3 = 0;

      for (let ky = 0; ky < 3; ky++) {
        const yy = ky === 0 ? yUp : ky === 1 ? y : yDown;
        const wy = ky === 1 ? 2 : 1;
        const row = yy * width;
        for (let kx = 0; kx < 3; kx++) {
          const xx = kx === 0 ? xLeft : kx === 1 ? x : xRight;
          const wt = wy * (kx === 1 ? 2 : 1);
          const idx = row + xx;
          lum += lums[idx] * wt;
          bl += blossom[idx] * wt;
          wsum += wt;
          const tone = toneGrid[idx];
          if (tone === 0) w0 += wt;
          else if (tone === 1) w1 += wt;
          else if (tone === 2) w2 += wt;
          else if (tone === 3) w3 += wt;
        }
      }

      const i = y * width + x;
      nextLums[i] = lum / wsum;
      nextBlossom[i] = bl / wsum;
      let tone = 0;
      let best = w0;
      if (w1 > best) {
        best = w1;
        tone = 1;
      }
      if (w2 > best) {
        best = w2;
        tone = 2;
      }
      if (w3 > best) {
        tone = 3;
      }
      nextTone[i] = tone;
    }
    }
    if (y < height) await yieldToMain();
  }

  lums.set(nextLums);
  blossom.set(nextBlossom);
  toneGrid.set(nextTone);
};

/**
 * GPU-Atlas Accelerated Living Botanical Flower-Field ASCII Engine.
 * Separates airy sunlit sky & clouds from crisp meadow grass, silhouette stems,
 * red poppies, lavender blooms, and white daisies via a 2x supersampled glyph atlas.
 */
export const DitherAsciiStage: React.FC<DitherAsciiStageProps> = ({
  isDark,
  className = '',
  paused = false,
  onLoadProgress,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onLoadProgressRef = useRef(onLoadProgress);
  const pausedRef = useRef(paused);
  const gridsRef = useRef<(LoadedPhotoGrid | null)[]>(STAGE_SCENES.map(() => null));
  const sizeRef = useRef<{ width: number; height: number }>({ width: 1280, height: 760 });
  const sceneInitializedRef = useRef(false);

  const pointerRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    lastActiveTs: number;
  }>({
    x: -1,
    y: -1,
    vx: 0,
    vy: 0,
    lastActiveTs: 0,
  });

  const ripplesRef = useRef<AsciiRipple[]>([]);
  const petalsRef = useRef<FloatingPetal[]>([]);
  const activeSceneRef = useRef<number>(0);
  const heroActiveRef = useRef<boolean>(true);
  const isDarkRef = useRef(isDark);

  // Offscreen Native-DPR Glyph Atlas [row = tone * 2 + alphaTier][col = glyphIndex]
  const atlasRef = useRef<GlyphAtlas | null>(null);
  const needsRedrawRef = useRef<boolean>(false);

  useEffect(() => {
    onLoadProgressRef.current = onLoadProgress;
  }, [onLoadProgress]);

  useEffect(() => {
    isDarkRef.current = isDark;
    atlasRef.current = null;
    needsRedrawRef.current = true;
  }, [isDark]);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) needsRedrawRef.current = true;
  }, [paused]);

  useEffect(() => {
    let cancelled = false;
    let settled = 0;
    const total = STAGE_SCENES.length;
    let worker: Worker | null = null;
    let workerUrl: string | null = null;
    let processing: Promise<void> = Promise.resolve();
    onLoadProgressRef.current?.(0, total);
    const reportSettled = () => {
      settled += 1;
      onLoadProgressRef.current?.(settled, total);
    };
    const enqueueJob = (job: {
      index: number;
      sampleW?: number;
      sampleH?: number;
      data?: ArrayBuffer;
      error?: string;
    }) => {
      processing = processing.then(() => processScene(job));
    };

    const processScene = async (job: {
      index: number;
      sampleW?: number;
      sampleH?: number;
      data?: ArrayBuffer;
      error?: string;
    }) => {
      if (cancelled) return;
      const scene = STAGE_SCENES[job.index];
      if (job.error || !job.data || !job.sampleW || !job.sampleH) {
        needsRedrawRef.current = true;
        reportSettled();
        return;
      }
      const sampleW = job.sampleW;
      const sampleH = job.sampleH;
      const rgba = new Uint8ClampedArray(job.data);
      const lums = new Float32Array(sampleW * sampleH);
      const blossom = new Float32Array(sampleW * sampleH);
      const toneGrid = new Uint8Array(sampleW * sampleH);
      const isBustScene = scene.detail === 'bust';

      let y = 0;
      while (y < sampleH) {
        const endY = Math.min(sampleH, y + PROCESS_ROWS_PER_CHUNK);
        for (; y < endY; y++) {
          const ny = y / Math.max(1, sampleH - 1);
          for (let x = 0; x < sampleW; x++) {
            const i = y * sampleW + x;
            const r = rgba[i * 4] / 255;
            const g = rgba[i * 4 + 1] / 255;
            const b = rgba[i * 4 + 2] / 255;

            if (scene.mode === 'upward-cosmos') {
              const classified = classifyUpwardFloralSilhouette(r, g, b, ny);
              lums[i] = classified.lum;
              blossom[i] = classified.petal;
              if (classified.kind === 'purple-flower') {
                toneGrid[i] = 1; // Iris Purple cosmos petals
              } else if (classified.kind === 'rose-flower') {
                toneGrid[i] = 2; // Rose Quartz / deep stamen crowns
              } else if (classified.kind === 'foliage') {
                toneGrid[i] = 0; // Pastel Zelyonka slender stems & leaves
              } else if (classified.kind === 'sky') {
                toneGrid[i] = 255; // Keep sky out of tone votes during smoothing
              } else {
                toneGrid[i] = 3;
              }
            } else if (scene.mode === 'meadow') {
              const classified = classifyMeadowPixel(r, g, b, ny, false);
              lums[i] = classified.lum;
              blossom[i] = classified.petal;
              if (classified.kind === 'purple-flower' || classified.kind === 'cloud') {
                toneGrid[i] = 1; // Iris Purple
              } else if (classified.kind === 'rose-flower') {
                toneGrid[i] = 2; // Poppy / Rose Quartz
              } else if (classified.kind === 'daisy') {
                toneGrid[i] = 3; // Champagne / Daisy
              } else {
                toneGrid[i] = 0; // Foliage Zelyonka
              }
            } else {
              const rawLum = 0.299 * r + 0.587 * g + 0.114 * b;
              const chroma = Math.max(r, g, b) - Math.min(r, g, b);
              const warmOrVioletPetal = Math.max(0, (r * 0.62 + b * 0.68 - g * 0.64) * 1.55);
              const brightWhitePetal = Math.max(0, (rawLum - 0.54) * 1.95);
              const petalScore = isBustScene
                ? Math.min(
                    1,
                    (warmOrVioletPetal * 0.8 +
                      brightWhitePetal * 0.58 +
                      chroma * 0.5) *
                      (0.18 +
                        0.82 * Math.min(1, Math.max(0, (chroma - 0.06) / 0.16)))
                  )
                : Math.min(
                    1,
                    warmOrVioletPetal * 0.8 + brightWhitePetal * 0.68 + chroma * 0.32
                  );
              const oriented = Math.min(1, rawLum * 0.92 + petalScore * 0.32);
              lums[i] = isBustScene
                ? normalizePhotoLuminance(oriented, 1.12, -0.01)
                : normalizePhotoLuminance(oriented, 1.44, 0.04);
              blossom[i] = petalScore;
              toneGrid[i] =
                petalScore > 0.42
                  ? b >= r * 0.88
                    ? 1
                    : 2
                  : isBustScene && chroma < 0.18 && rawLum > 0.35
                    ? 3
                    : 0;
            }
          }
        }
        if (cancelled) return;
        if (y < sampleH) await yieldToMain();
      }

      if (scene.mode === 'upward-cosmos') {
        await smoothStippleGrid(lums, blossom, toneGrid, sampleW, sampleH);
      }

      if (cancelled) return;
      gridsRef.current[job.index] = {
        w: sampleW,
        h: sampleH,
        data: lums,
        blossom,
        toneGrid,
        mode: scene.mode,
        fit: scene.fit ?? 'cover',
        detail: scene.detail,
      };
      needsRedrawRef.current = true;
      reportSettled();
    };

    try {
      workerUrl = URL.createObjectURL(
        new Blob([STAGE_PHOTO_WORKER_SOURCE], { type: 'text/javascript' })
      );
      worker = new Worker(workerUrl);
    } catch {
      worker = null;
    }

    if (worker) {
      worker.onmessage = (event: MessageEvent) => enqueueJob(event.data);
    }

    STAGE_SCENES.forEach((scene, index) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        if (cancelled) return;
        needsRedrawRef.current = true;
        reportSettled();
      };
      img.onload = () => {
        if (cancelled) return;
        const inset = scene.cropInset ?? { left: 0, top: 0, right: 1, bottom: 1 };
        const sx = Math.round(img.width * inset.left);
        const sy = Math.round(img.height * inset.top);
        const sw = Math.max(1, Math.round(img.width * (inset.right - inset.left)));
        const sh = Math.max(1, Math.round(img.height * (inset.bottom - inset.top)));
        const sampleW = scene.detail === 'bust' ? 720 : 540;
        const sampleH = Math.max(260, Math.round((sh / Math.max(1, sw)) * sampleW));
        if (worker) {
          worker.postMessage({
            index,
            src: new URL(scene.src, window.location.href).href,
            sx,
            sy,
            sw,
            sh,
            sampleW,
            sampleH,
          });
          return;
        }
        const off = document.createElement('canvas');
        off.width = sampleW;
        off.height = sampleH;
        const octx = off.getContext('2d');
        if (!octx) {
          needsRedrawRef.current = true;
          reportSettled();
          return;
        }
        octx.drawImage(img, sx, sy, sw, sh, 0, 0, sampleW, sampleH);
        const data = octx.getImageData(0, 0, sampleW, sampleH).data;
        enqueueJob({ index, sampleW, sampleH, data: data.buffer });
      };
      img.src = scene.src;
    });

    return () => {
      cancelled = true;
      worker?.terminate();
      if (workerUrl) URL.revokeObjectURL(workerUrl);
    };
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;

      const probe = y + window.innerHeight * SCENE_SWITCH_PROBE;
      const heroEl = document.querySelector<HTMLElement>('main > section');
      const heroEnded = heroEl
        ? heroEl.getBoundingClientRect().bottom + y <= probe
        : y >= window.innerHeight * 0.9;
      let nextScene = 0;
      for (const section of SECTION_SCENES) {
        const el = document.getElementById(section.id);
        if (el && el.getBoundingClientRect().top + y <= probe) {
          nextScene = section.scene;
        }
      }
      if (nextScene !== activeSceneRef.current) {
        activeSceneRef.current = nextScene;
        needsRedrawRef.current = true;
        if (sceneInitializedRef.current) {
          window.dispatchEvent(
            new CustomEvent('stage-scene-change', { detail: { scene: nextScene } })
          );
        }
      }
      sceneInitializedRef.current = true;

      const heroActive = !heroEnded;
      if (heroActive !== heroActiveRef.current) {
        heroActiveRef.current = heroActive;
        needsRedrawRef.current = true;
        if (!heroActive) {
          pointerRef.current = { x: -1, y: -1, vx: 0, vy: 0, lastActiveTs: 0 };
          ripplesRef.current = [];
          petalsRef.current = [];
        }
      }
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const getAtlas = (cellW: number, cellH: number, dpr: number, dark: boolean) => {
      if (
        atlasRef.current &&
        atlasRef.current.cellW === cellW &&
        atlasRef.current.cellH === cellH &&
        atlasRef.current.dpr === dpr &&
        atlasRef.current.dark === dark
      ) {
        return atlasRef.current;
      }

      const padW = Math.round((cellW + 3) * dpr);
      const padH = Math.round((cellH + 3) * dpr);
      // 4 tones x 2 crisp intensity tiers = 8 rows:
      // 0,1: Zelyonka stems/foliage, 2,3: Iris Purple petals, 4,5: Rose Quartz cores/poppies, 6,7: Champagne highlights
      const palette = dark
        ? [
            'rgba(92, 224, 178, 0.64)',
            'rgba(116, 240, 198, 0.98)',
            'rgba(199, 176, 255, 0.72)',
            'rgba(218, 198, 255, 1.0)',
            'rgba(244, 158, 190, 0.82)',
            'rgba(255, 146, 182, 1.0)',
            'rgba(238, 228, 200, 0.72)',
            'rgba(252, 244, 218, 1.0)',
          ]
        : [
            'rgba(0, 48, 30, 1.0)',
            'rgba(0, 24, 14, 1.0)',
            'rgba(34, 14, 104, 1.0)',
            'rgba(16, 4, 60, 1.0)',
            'rgba(104, 8, 40, 1.0)',
            'rgba(62, 2, 22, 1.0)',
            'rgba(82, 46, 0, 1.0)',
            'rgba(48, 24, 0, 1.0)',
          ];

      const glyphCount = ATLAS_GLYPHS.length;
      const atlasCanvas = document.createElement('canvas');
      atlasCanvas.width = glyphCount * padW;
      atlasCanvas.height = palette.length * padH;
      const actx = atlasCanvas.getContext('2d');
      let pixels: ImageData | null = null;
      if (actx) {
        actx.font = `700 ${Math.round(cellW * 1.24 * dpr)}px "JetBrains Mono", monospace`;
        actx.textBaseline = 'middle';
        actx.textAlign = 'center';
        for (let r = 0; r < palette.length; r++) {
          actx.fillStyle = palette[r];
          const cy = r * padH + padH * 0.5;
          for (let g = 0; g < glyphCount; g++) {
            actx.fillText(ATLAS_GLYPHS[g], g * padW + padW * 0.5, cy);
          }
        }
        pixels = actx.getImageData(0, 0, atlasCanvas.width, atlasCanvas.height);
      }

      const tileCount = palette.length * glyphCount;
      const tileStart = new Int32Array(tileCount + 1);
      let inkX = new Int16Array(0);
      let inkY = new Int16Array(0);
      let inkRgba = new Uint8Array(0);
      if (pixels) {
        const data = pixels.data;
        const atlasW = atlasCanvas.width;
        let total = 0;
        for (let tr = 0; tr < palette.length; tr++) {
          for (let g = 0; g < glyphCount; g++) {
            tileStart[tr * glyphCount + g] = total;
            let count = 0;
            for (let dy = 0; dy < padH; dy++) {
              let p = ((tr * padH + dy) * atlasW + g * padW) * 4;
              for (let dx = 0; dx < padW; dx++, p += 4) {
                if (data[p + 3] !== 0) count++;
              }
            }
            total += count;
          }
        }
        tileStart[tileCount] = total;
        inkX = new Int16Array(total);
        inkY = new Int16Array(total);
        inkRgba = new Uint8Array(total * 4);
        let k = 0;
        for (let tr = 0; tr < palette.length; tr++) {
          for (let g = 0; g < glyphCount; g++) {
            for (let dy = 0; dy < padH; dy++) {
              let p = ((tr * padH + dy) * atlasW + g * padW) * 4;
              for (let dx = 0; dx < padW; dx++, p += 4) {
                const a = data[p + 3];
                if (a !== 0) {
                  inkX[k] = dx;
                  inkY[k] = dy;
                  const o = k * 4;
                  inkRgba[o] = data[p];
                  inkRgba[o + 1] = data[p + 1];
                  inkRgba[o + 2] = data[p + 2];
                  inkRgba[o + 3] = a;
                  k++;
                }
              }
            }
          }
        }
      }

      atlasRef.current = {
        cellW,
        cellH,
        padW,
        padH,
        dpr,
        dark,
        glyphCount,
        tileStart,
        inkX,
        inkY,
        inkRgba,
      };
      return atlasRef.current;
    };

    let rafId = 0;
    let time = 0.8;
    let lastTs = performance.now();
    let lastRenderTs = 0;
    let dprRef = 1;
    let compositeGrid = new Float32Array(1);
    let compositeBlossom = new Float32Array(1);
    let compositeTone = new Uint8Array(1);
    let rowWind = new Float32Array(0);
    let rowWindCol = new Float32Array(0);
    let rowDrift = new Float32Array(0);
    let rowSin = new Float32Array(0);
    let colWind = new Float32Array(0);
    let colDrift = new Float32Array(0);
    let colSin = new Float32Array(0);
    let frameImage: ImageData | null = null;
    let framePixels = new Uint8ClampedArray(0);
    let framePixels32 = new Uint32Array(0);
    let frameW = 0;
    let frameH = 0;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef = dpr;
      const width = Math.max(300, Math.floor(container.clientWidth));
      const height = Math.max(320, Math.floor(container.clientHeight));
      sizeRef.current = { width, height };
      const backingW = Math.round(width * dpr);
      const backingH = Math.round(height * dpr);
      if (canvas.width !== backingW || canvas.height !== backingH) {
        canvas.width = backingW;
        canvas.height = backingH;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    };

    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(container);

    const drawFrame = (now: number) => {
      if (!canvas.isConnected) return;
      rafId = requestAnimationFrame(drawFrame);

      if (document.hidden || pausedRef.current) {
        lastTs = now;
        return;
      }

      const heroActive = heroActiveRef.current;
      const pointerActiveRecent = heroActive && now - pointerRef.current.lastActiveTs < 550;

      if (!needsRedrawRef.current && now - lastRenderTs < ANIMATION_FRAME_MS) {
        return;
      }
      needsRedrawRef.current = false;
      lastRenderTs = now;

      const dt = Math.min(0.18, (now - lastTs) / 1000);
      lastTs = now;
      time += dt;

      pointerRef.current.vx *= Math.pow(0.06, dt);
      pointerRef.current.vy *= Math.pow(0.06, dt);

      if (heroActive && ripplesRef.current.length > 0) {
        ripplesRef.current = ripplesRef.current
          .map((r) => ({ ...r, age: r.age + dt }))
          .filter((r) => r.age < 1.15);
      }

      if (heroActive && petalsRef.current.length > 0) {
        petalsRef.current = petalsRef.current
          .map((p) => ({
            ...p,
            x: p.x + p.vx * dt + Math.sin(time * 1.4 + p.age * 2.5) * 0.00025,
            y: p.y + p.vy * dt,
            age: p.age + dt,
          }))
          .filter((p) => p.age < p.life && p.y > -0.05 && p.x > -0.05 && p.x < 1.05);
      }

      const { width, height } = sizeRef.current;
      const dpr = dprRef;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Finer lattice in hero and bust scenes so large blossoms and carved details stay crisp
      const isHeroScene = activeSceneRef.current === 0;
      const grid =
        gridsRef.current[activeSceneRef.current] ?? gridsRef.current.find(Boolean) ?? null;
      const isBustScene = grid?.detail === 'bust';
      const cellW = isHeroScene || isBustScene ? 4 : width < 640 ? 5 : 6;
      const cellH = isHeroScene || isBustScene ? 5 : 7;
      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);

      if (compositeGrid.length !== cols * rows) {
        compositeGrid = new Float32Array(cols * rows);
        compositeBlossom = new Float32Array(cols * rows);
        compositeTone = new Uint8Array(cols * rows);
      }
      if (isHeroScene) {
        if (rowWind.length !== rows) {
          rowWind = new Float32Array(rows);
          rowWindCol = new Float32Array(rows);
          rowDrift = new Float32Array(rows);
          rowSin = new Float32Array(rows);
        }
        if (colWind.length !== cols) {
          colWind = new Float32Array(cols);
          colDrift = new Float32Array(cols);
          colSin = new Float32Array(cols);
        }
        for (let r = 0; r < rows; r++) {
          const ny = r / Math.max(1, rows - 1);
          const weight = Math.max(0.15, 0.88 - ny * 0.55);
          rowWind[r] = Math.sin(ny * 3.8 + time * 0.65) * 0.0022 * weight;
          rowWindCol[r] = 0.35 * 0.0022 * weight;
          rowDrift[r] = Math.cos(ny * 1.6);
          rowSin[r] = Math.sin(ny * 1.6);
        }
        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols - 1);
          colWind[c] = Math.sin(nx * 2.2 + time * 0.65);
          colDrift[c] = Math.cos(nx * 4.2 - time * 0.52);
          colSin[c] = Math.sin(nx * 4.2 - time * 0.52);
        }
      }

      const dark = isDarkRef.current;
      const atlas = getAtlas(cellW, cellH, dpr, dark);
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pvx = pointerRef.current.vx;
      const pvy = pointerRef.current.vy;
      const ripples = ripplesRef.current;
      const boxAspect = width / Math.max(1, height);

      // Precompute cover mapping scalars (zero per-cell object allocs)
      // Anchor upward-cosmos cleanly to the bottom edge so stems grow tall out of the viewport base
      let axStart = 0, axSpan = 1, ayStart = 0, aySpan = 1;
      let containX = 0, containY = 0, containW = 1, containH = 1;
      let useContain = false;
      if (grid) {
        const imgAspect = grid.w / grid.h;
        if (grid.fit === 'contain') {
          useContain = true;
          const fitScale = grid.detail === 'bust' ? 1.1 : 1;
          containW = fitScale * (imgAspect >= boxAspect ? 1 : imgAspect / boxAspect);
          containH = fitScale * (imgAspect >= boxAspect ? boxAspect / imgAspect : 1);
          containX = (1 - containW) * 0.5;
          containY = (1 - containH) * 0.5;
        } else if (imgAspect > boxAspect) {
          axSpan = boxAspect / imgAspect;
          axStart =
            grid.mode === 'upward-cosmos'
              ? Math.max(0, Math.min(1 - axSpan, 0.14))
              : (1 - axSpan) * 0.5;
        } else {
          aySpan = imgAspect / boxAspect;
          ayStart = grid.mode === 'upward-cosmos' ? 1 - aySpan : (1 - aySpan) * 0.5;
        }
      }

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows - 1);
        const breezeHeightWeight = Math.max(0.15, 0.88 - ny * 0.55);
        const waveBase = Math.sin(ny * 3.8 + time * 0.65);

        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols - 1);
          let swayX: number;
          let swayY: number;
          if (isHeroScene) {
            swayX = rowWind[r] + rowWindCol[r] * colWind[c];
            swayY = (colDrift[c] * rowDrift[r] - colSin[c] * rowSin[r]) * 0.0011;
          } else {
            swayX = (waveBase + Math.sin(nx * 2.2 + time * 0.65) * 0.35) * 0.0022 * breezeHeightWeight;
            swayY = Math.cos(nx * 4.2 - time * 0.52 + ny * 1.6) * 0.0011;
          }

          if (px >= 0 && py >= 0 && pointerActiveRecent) {
            const dx = (nx - px) * boxAspect;
            const dy = ny - py;
            const dist = Math.hypot(dx, dy);
            if (dist < 0.14) {
              const windInfluence = Math.pow(1 - dist / 0.14, 1.7);
              const angle = Math.atan2(dy, dx);
              swayX += Math.cos(angle) * windInfluence * 0.011 + pvx * windInfluence * 0.018;
              swayY += Math.sin(angle) * windInfluence * 0.008 + pvy * windInfluence * 0.014;
            }
          }

          const sx = Math.max(0, Math.min(1, nx - swayX));
          const sy = Math.max(0, Math.min(1, ny - swayY));
          let lum = 0;
          let petal = 0;
          let tone = 0;

          if (grid) {
            const srcX = useContain ? (sx - containX) / containW : axStart + sx * axSpan;
            const srcY = useContain ? (sy - containY) / containH : ayStart + sy * aySpan;
            if (srcX >= 0 && srcX <= 1 && srcY >= 0 && srcY <= 1) {
              const gridX = srcX * grid.w - 0.5;
              const gridY = srcY * grid.h - 0.5;
              if (isHeroScene || isBustScene) {
                const gx = Math.max(0, Math.min(grid.w - 1, gridX));
                const gy = Math.max(0, Math.min(grid.h - 1, gridY));
                const x0 = gx | 0;
                const y0 = gy | 0;
                const x1 = x0 + 1 < grid.w ? x0 + 1 : x0;
                const y1 = y0 + 1 < grid.h ? y0 + 1 : y0;
                const tx = gx - x0;
                const ty = gy - y0;
                const i00 = y0 * grid.w + x0;
                const i10 = y0 * grid.w + x1;
                const i01 = y1 * grid.w + x0;
                const i11 = y1 * grid.w + x1;
                const w00 = (1 - tx) * (1 - ty);
                const w10 = tx * (1 - ty);
                const w01 = (1 - tx) * ty;
                const w11 = tx * ty;
                lum =
                  grid.data[i00] * w00 +
                  grid.data[i10] * w10 +
                  grid.data[i01] * w01 +
                  grid.data[i11] * w11;
                petal =
                  grid.blossom[i00] * w00 +
                  grid.blossom[i10] * w10 +
                  grid.blossom[i01] * w01 +
                  grid.blossom[i11] * w11;
                const toneX = tx < 0.5 ? x0 : x1;
                const toneY = ty < 0.5 ? y0 : y1;
                tone = grid.toneGrid[toneY * grid.w + toneX];
              } else {
                const sampleX = Math.min(grid.w - 1, Math.max(0, (srcX * grid.w) | 0));
                const sampleY = Math.min(grid.h - 1, Math.max(0, (srcY * grid.h) | 0));
                const sIdx = sampleY * grid.w + sampleX;
                lum = grid.data[sIdx];
                petal = grid.blossom[sIdx];
                tone = grid.toneGrid[sIdx];
              }
            }
          } else {
            lum = 0.25 + 0.18 * Math.sin(nx * 7 + time) * Math.cos(ny * 7 - time);
            petal = lum > 0.35 ? 0.5 : 0;
            tone = lum > 0.3 ? 1 : 0;
          }

          const idx = r * cols + c;
          compositeGrid[idx] = lum;
          compositeBlossom[idx] = petal;
          compositeTone[idx] = tone;
        }
      }

      const glyphCount = atlas.glyphCount;
      const padW = atlas.padW;
      const padH = atlas.padH;
      const halfPadW = (padW - cellW * dpr) * 0.5;
      const halfPadH = (padH - cellH * dpr) * 0.5;

      const cw = canvas.width;
      const ch = canvas.height;
      if (!frameImage || frameW !== cw || frameH !== ch) {
        frameW = cw;
        frameH = ch;
        frameImage = new ImageData(cw, ch);
        framePixels = frameImage.data;
        framePixels32 = new Uint32Array(framePixels.buffer);
      }
      framePixels32.fill(0);

      const isUpwardCosmos = grid?.mode === 'upward-cosmos';
      const edgeSens = isUpwardCosmos ? 0.14 : 0.12;
      const STEM_GRASS_RAMP = dark ? '  .,:;|/\\+#' : '  ::;+*|/\\#@';
      const BLOSSOM_RAMP = dark
        ? isUpwardCosmos
          ? '  ·.:+*o✽✿'
          : '  ·.:o*✽✿@O'
        : isUpwardCosmos
          ? '  :+*o✽✿✿@#'
          : '  :;o*✽✿@O#';

      for (let r = 0; r < rows; r++) {
        const yPos = r * cellH * dpr;
        const ny = r / Math.max(1, rows - 1);
        const rUp = r > 0 ? r - 1 : 0;
        const rDown = r < rows - 1 ? r + 1 : rows - 1;

        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const petalScore = compositeBlossom[idx];
          const semanticTone = compositeTone[idx];

          const cLeft = c > 0 ? c - 1 : 0;
          const cRight = c < cols - 1 ? c + 1 : cols - 1;
          const lumRaw = compositeGrid[idx];
          const gx = compositeGrid[r * cols + cRight] - compositeGrid[r * cols + cLeft];
          const gy = compositeGrid[rDown * cols + c] - compositeGrid[rUp * cols + c];
          const edge = Math.min(1, Math.hypot(gx, gy) * 2.15);
          const breath = 0.008 * Math.sin(c * 0.14 - time * 0.75 + Math.cos(r * 0.14 + time * 0.6));
          const adjLum = lumRaw < 0.08 ? lumRaw : Math.max(0, Math.min(1, lumRaw + breath));

          const isBustStone = isBustScene && semanticTone === 3 && petalScore < 0.34;
          const isSharpStemRidge =
            isUpwardCosmos && edge > 0.32 && petalScore < 0.68 && ny > 0.36;
          const isFlowerCell =
            !isBustStone &&
            !isSharpStemRidge &&
            (petalScore > 0.34 ||
              semanticTone === 2 ||
              (semanticTone === 3 && !isUpwardCosmos) ||
              (semanticTone === 1 && petalScore > 0.25));
          const isCloudCell =
            !isUpwardCosmos && adjLum < 0.28 && semanticTone === 1 && petalScore < 0.15;

          let drawGlyph = ' ';
          let isCellAccent = false;

          if (isCloudCell) {
            drawGlyph = adjLum > 0.14 ? ':' : '.';
          } else if (isFlowerCell) {
            const rampIdx = Math.min(
              BLOSSOM_RAMP.length - 1,
              (adjLum * (BLOSSOM_RAMP.length - 0.001)) | 0
            );
            drawGlyph = BLOSSOM_RAMP[rampIdx];
            isCellAccent = true;
          } else if (edge > edgeSens && adjLum > 0.13) {
            const angle = Math.atan2(gy, gx);
            const absAngle = Math.abs(angle);
            if (absAngle < Math.PI * 0.18 || absAngle > Math.PI * 0.82) drawGlyph = '|';
            else if (absAngle > Math.PI * 0.34 && absAngle < Math.PI * 0.66) drawGlyph = '-';
            else if ((gx > 0 && gy > 0) || (gx < 0 && gy < 0)) drawGlyph = '\\';
            else drawGlyph = '/';
          } else {
            const rampIdx = Math.min(
              STEM_GRASS_RAMP.length - 1,
              (adjLum * (STEM_GRASS_RAMP.length - 0.001)) | 0
            );
            drawGlyph = STEM_GRASS_RAMP[rampIdx];
          }

          // Never fill blank sky with a hover halo ring
          if (drawGlyph === ' ') continue;

          let accentBoost = isCellAccent ? 0.72 : 0;
          let waveOffsetX = 0;
          let waveOffsetY = 0;

          if (px >= 0 && py >= 0 && pointerActiveRecent) {
            const nx = c / Math.max(1, cols - 1);
            const dx = (nx - px) * boxAspect;
            const dy = ny - py;
            const pDist = Math.hypot(dx, dy);
            if (pDist < 0.10) {
              const influence = Math.pow(1 - pDist / 0.10, 1.5);
              const angle = Math.atan2(dy, dx);
              const pull = influence * 2.4;
              waveOffsetX = Math.cos(angle) * pull + pvx * influence * 4.5;
              waveOffsetY = Math.sin(angle) * pull + pvy * influence * 4.5;
              accentBoost = Math.max(accentBoost, influence * 0.45);
            }
          }

          for (let i = 0; i < ripples.length; i++) {
            const rp = ripples[i];
            const nx = c / Math.max(1, cols - 1);
            const rDist = Math.hypot((nx - rp.x) * boxAspect, ny - rp.y);
            const ringRadius = rp.age * 0.48;
            const delta = Math.abs(rDist - ringRadius);
            if (delta < 0.035) {
              const fade = (1 - rp.age / 1.15) * (1 - delta / 0.035);
              accentBoost = Math.max(accentBoost, fade * 0.65);
            }
          }

          let finalGlyph = drawGlyph;
          const cellHash = ((c * 374761393) ^ (r * 668265263)) & 255;
          let toneRow = 0;

          if (isCloudCell) {
            finalGlyph = cellHash % 3 === 0 ? ':' : cellHash % 2 === 0 ? '.' : '·';
            toneRow = 2;
          } else if (isSharpStemRidge) {
            const bright = adjLum > 0.44 ? 1 : 0;
            toneRow = bright;
          } else if (isFlowerCell || accentBoost > 0.55) {
            if (
              petalScore > 0.68 &&
              adjLum > 0.52 &&
              (finalGlyph === '·' || finalGlyph === '.' || finalGlyph === ',' || finalGlyph === 'o')
            ) {
              finalGlyph = cellHash % 3 === 0 ? '✿' : cellHash % 2 === 0 ? '✽' : '*';
            }
            const bright = adjLum > 0.42 || petalScore > 0.48 ? 1 : 0;
            if (semanticTone === 1 || (accentBoost > 0.6 && semanticTone === 0)) {
              toneRow = 2 + bright;
            } else if (semanticTone === 2) {
              toneRow = cellHash < 42 ? 2 + bright : 4 + bright;
            } else if (semanticTone === 3) {
              toneRow = cellHash < 70 ? 2 + bright : 6 + bright;
            } else {
              toneRow = cellHash < 150 ? 2 + bright : 4 + bright;
            }
          } else if (isBustStone) {
            const bright = adjLum > 0.34 || edge > 0.18 ? 1 : 0;
            toneRow = 6 + bright;
          } else {
            const bright = adjLum > 0.34 || edge > 0.18 ? 1 : 0;
            toneRow = ny > 0.62 && cellHash < 20 ? 2 + bright : bright;
          }

          const gIdx = GLYPH_INDEX.get(finalGlyph) ?? 0;
          const destX = Math.round(c * cellW * dpr + waveOffsetX * dpr - halfPadW);
          const destY = Math.round(yPos + waveOffsetY * dpr - halfPadH);

          blitAtlasTile(
            atlas,
            framePixels,
            cw,
            ch,
            toneRow * glyphCount + gIdx,
            destX,
            destY
          );
        }
      }

      // Render drifting interactive ASCII petals via fast Atlas blit
      const petals = petalsRef.current;
      if (heroActive && petals.length > 0) {
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          const toneRow = pt.tone === 'rose' ? 5 : pt.tone === 'zelyonka' ? 1 : 3;
          const gIdx = GLYPH_INDEX.get(pt.glyph) ?? 11;
          blitAtlasTile(
            atlas,
            framePixels,
            cw,
            ch,
            toneRow * glyphCount + gIdx,
            Math.round(pt.x * width * dpr - padW * 0.5),
            Math.round(pt.y * height * dpr - padH * 0.5)
          );
        }
      }

      ctx.putImageData(frameImage, 0, 0);
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    let lastSpawn = 0;

    const onGlobalPointer = (e: PointerEvent) => {
      if (!heroActiveRef.current) return;
      const { width, height } = sizeRef.current;
      if (width <= 0 || height <= 0) return;

      const nx = Math.max(0, Math.min(1, e.clientX / width));
      const ny = Math.max(0, Math.min(1, e.clientY / height));
      const prev = pointerRef.current;
      const vx = prev.x >= 0 ? Math.max(-0.5, Math.min(0.5, (nx - prev.x) * 18)) : 0;
      const vy = prev.y >= 0 ? Math.max(-0.5, Math.min(0.5, (ny - prev.y) * 18)) : 0;
      const now = performance.now();

      pointerRef.current = { x: nx, y: ny, vx, vy, lastActiveTs: now };

      if (now - lastSpawn > 190 && Math.hypot(vx, vy) > 0.045) {
        lastSpawn = now;
        const seed = Math.floor(now) % PETAL_GLYPHS.length;
        const tones: FloatingPetal['tone'][] = ['purple', 'rose', 'zelyonka'];
        petalsRef.current = [
          ...petalsRef.current.slice(-7),
          {
            x: nx,
            y: ny,
            vx: vx * 0.08 + (Math.random() - 0.5) * 0.018,
            vy: -0.028 - Math.random() * 0.02 + vy * 0.05,
            age: 0,
            life: 1.05,
            glyph: PETAL_GLYPHS[seed],
            tone: tones[Math.floor(now / 17) % tones.length],
          },
        ];
      }
    };

    const onGlobalClick = (e: MouseEvent) => {
      if (!heroActiveRef.current) return;
      const { width, height } = sizeRef.current;
      const cx = Math.max(0, Math.min(1, e.clientX / Math.max(1, width)));
      const cy = Math.max(0, Math.min(1, e.clientY / Math.max(1, height)));
      pointerRef.current.lastActiveTs = performance.now();

      ripplesRef.current = [...ripplesRef.current.slice(-1), { x: cx, y: cy, age: 0 }];

      const burst: FloatingPetal[] = Array.from({ length: 2 }, (_, idx) => ({
        x: cx,
        y: cy,
        vx: Math.cos(idx * Math.PI) * 0.032,
        vy: -0.03 - idx * 0.01,
        age: 0,
        life: 1.05,
        glyph: PETAL_GLYPHS[idx % PETAL_GLYPHS.length],
        tone: idx === 0 ? 'rose' : 'purple',
      }));
      petalsRef.current = [...petalsRef.current.slice(-6), ...burst];
    };

    window.addEventListener('pointermove', onGlobalPointer, { passive: true });
    window.addEventListener('click', onGlobalClick, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onGlobalPointer);
      window.removeEventListener('click', onGlobalClick);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="dither-ascii-stage"
      aria-hidden="true"
      className={`pointer-events-none overflow-hidden select-none ${className}`}
    >
      <canvas
        ref={canvasRef}
        data-testid="ascii-hero-canvas"
        className="block w-full h-full"
      />
    </div>
  );
};
