import React, { useEffect, useRef } from 'react';
import { AsciiRipple } from '../utils/asciiField';
import {
  classifyMeadowPixel,
  classifyUpwardFloralSilhouette,
  normalizePhotoLuminance,
} from '../utils/imageDitherEngine';

interface DitherAsciiStageProps {
  isDark: boolean;
  className?: string;
}

type StageSceneMode = 'upward-cosmos' | 'meadow' | 'floral';

interface StageSceneConfig {
  src: string;
  mode: StageSceneMode;
  cropInset?: { left: number; top: number; right: number; bottom: number };
}

interface LoadedPhotoGrid {
  w: number;
  h: number;
  data: Float32Array;
  blossom: Float32Array;
  toneGrid: Uint8Array; // 0=zelyonka, 1=purple, 2=rose, 3=cloud/champagne
  mode: StageSceneMode;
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
    src: '/assets/aistudio/image_d1cd9f75.png',
    mode: 'upward-cosmos',
    // Trim top screenshot chrome and bottom hairline margin cleanly
    cropInset: { left: 0.015, top: 0.055, right: 0.985, bottom: 0.975 },
  },
  {
    src: '/src/assets/images/hero_poppy_flower_sky_1797081397169.jpg',
    mode: 'meadow',
  },
  {
    src: '/src/assets/images/hero_greek_floral_bust_1797003866019.jpg',
    mode: 'floral',
  },
  {
    src: '/src/assets/images/lab_greek_floral_atrium_1797003865685.jpg',
    mode: 'floral',
  },
];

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

/**
 * GPU-Atlas Accelerated Living Botanical Flower-Field ASCII Engine.
 * Separates airy sunlit sky & clouds from crisp meadow grass, silhouette stems,
 * red poppies, lavender blooms, and white daisies via a 2x supersampled glyph atlas.
 */
export const DitherAsciiStage: React.FC<DitherAsciiStageProps> = ({
  isDark,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gridsRef = useRef<(LoadedPhotoGrid | null)[]>(STAGE_SCENES.map(() => null));
  const sizeRef = useRef<{ width: number; height: number }>({ width: 1280, height: 760 });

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
  const scrollProgressRef = useRef<number>(0);
  const scrollYRef = useRef<number>(0);
  const isDarkRef = useRef(isDark);

  // Offscreen Native-DPR Glyph Atlas [row = tone * 2 + alphaTier][col = glyphIndex]
  const atlasRef = useRef<{
    canvas: HTMLCanvasElement;
    cellW: number;
    cellH: number;
    padW: number;
    padH: number;
    dpr: number;
    dark: boolean;
  } | null>(null);
  const needsThemeRedrawRef = useRef<boolean>(false);

  useEffect(() => {
    isDarkRef.current = isDark;
    atlasRef.current = null;
    needsThemeRedrawRef.current = true;
  }, [isDark]);

  useEffect(() => {
    let cancelled = false;

    STAGE_SCENES.forEach((scene, index) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (cancelled) return;
        const inset = scene.cropInset ?? { left: 0, top: 0, right: 1, bottom: 1 };
        const sx0 = Math.round(img.width * inset.left);
        const sy0 = Math.round(img.height * inset.top);
        const sw0 = Math.max(1, Math.round(img.width * (inset.right - inset.left)));
        const sh0 = Math.max(1, Math.round(img.height * (inset.bottom - inset.top)));

        const sampleW = 720;
        const sampleH = Math.max(260, Math.round((sh0 / Math.max(1, sw0)) * sampleW));
        const off = document.createElement('canvas');
        off.width = sampleW;
        off.height = sampleH;
        const octx = off.getContext('2d');
        if (!octx) return;

        octx.imageSmoothingEnabled = true;
        octx.imageSmoothingQuality = 'high';
        octx.drawImage(img, sx0, sy0, sw0, sh0, 0, 0, sampleW, sampleH);
        const rgba = octx.getImageData(0, 0, sampleW, sampleH).data;
        const lums = new Float32Array(sampleW * sampleH);
        const blossom = new Float32Array(sampleW * sampleH);
        const toneGrid = new Uint8Array(sampleW * sampleH);

        for (let y = 0; y < sampleH; y++) {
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
              const petalScore = Math.min(
                1,
                warmOrVioletPetal * 0.8 + brightWhitePetal * 0.68 + chroma * 0.32
              );
              const oriented = Math.min(1, rawLum * 0.92 + petalScore * 0.32);
              lums[i] = normalizePhotoLuminance(oriented, 1.44, 0.04);
              blossom[i] = petalScore;
              toneGrid[i] = petalScore > 0.42 ? (b >= r * 0.88 ? 1 : 2) : 0;
            }
          }
        }

        gridsRef.current[index] = {
          w: sampleW,
          h: sampleH,
          data: lums,
          blossom,
          toneGrid,
          mode: scene.mode,
        };
      };
      img.src = scene.src;
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const y = window.scrollY;
      scrollYRef.current = y;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = Math.min(1, Math.max(0, y / maxScroll));
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateScroll);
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
            'rgba(16, 118, 84, 0.64)',
            'rgba(11, 96, 68, 0.98)',
            'rgba(99, 64, 196, 0.68)',
            'rgba(82, 44, 184, 1.0)',
            'rgba(186, 48, 96, 0.78)',
            'rgba(196, 36, 86, 1.0)',
            'rgba(136, 98, 26, 0.74)',
            'rgba(122, 84, 18, 0.98)',
          ];

      const atlasCanvas = document.createElement('canvas');
      atlasCanvas.width = ATLAS_GLYPHS.length * padW;
      atlasCanvas.height = palette.length * padH;
      const actx = atlasCanvas.getContext('2d');
      if (actx) {
        actx.font = `700 ${Math.round(cellW * 1.24 * dpr)}px "JetBrains Mono", monospace`;
        actx.textBaseline = 'middle';
        actx.textAlign = 'center';
        for (let r = 0; r < palette.length; r++) {
          actx.fillStyle = palette[r];
          const cy = r * padH + padH * 0.5;
          for (let g = 0; g < ATLAS_GLYPHS.length; g++) {
            actx.fillText(ATLAS_GLYPHS[g], g * padW + padW * 0.5, cy);
          }
        }
      }

      atlasRef.current = {
        canvas: atlasCanvas,
        cellW,
        cellH,
        padW,
        padH,
        dpr,
        dark,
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

      if (document.hidden) {
        lastTs = now;
        return;
      }

      const pointerActiveRecent = now - pointerRef.current.lastActiveTs < 550;
      const hasParticles = ripplesRef.current.length > 0 || petalsRef.current.length > 0;
      const inHero = scrollYRef.current < sizeRef.current.height * 1.25;

      // Calm, understated idle cadence; instant redraw on theme change
      const minFrameMs = pointerActiveRecent || hasParticles ? 110 : inHero ? 720 : 1000;
      if (!needsThemeRedrawRef.current && now - lastRenderTs < minFrameMs) {
        return;
      }
      needsThemeRedrawRef.current = false;
      lastRenderTs = now;

      const dt = Math.min(0.18, (now - lastTs) / 1000);
      lastTs = now;
      time += dt;

      pointerRef.current.vx *= Math.pow(0.06, dt);
      pointerRef.current.vy *= Math.pow(0.06, dt);

      if (ripplesRef.current.length > 0) {
        ripplesRef.current = ripplesRef.current
          .map((r) => ({ ...r, age: r.age + dt }))
          .filter((r) => r.age < 1.15);
      }

      if (petalsRef.current.length > 0) {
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

      // Ultra-crisp high-detail botanical ASCII lattice (6x7 balanced precision & speed)
      const cellW = width < 640 ? 5 : 6;
      const cellH = width < 640 ? 7 : 7;
      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);

      if (compositeGrid.length !== cols * rows) {
        compositeGrid = new Float32Array(cols * rows);
        compositeBlossom = new Float32Array(cols * rows);
        compositeTone = new Uint8Array(cols * rows);
      }

      const dark = isDarkRef.current;
      const atlas = getAtlas(cellW, cellH, dpr, dark);
      const px = pointerRef.current.x;
      const py = pointerRef.current.y;
      const pvx = pointerRef.current.vx;
      const pvy = pointerRef.current.vy;
      const ripples = ripplesRef.current;
      const scrollP = scrollProgressRef.current;
      const boxAspect = width / Math.max(1, height);

      // Hold the upward cosmos meadow cleanly across Hero before morphing down the page
      const shiftedP = scrollP <= 0.14 ? 0 : (scrollP - 0.14) / 0.86;
      const sceneFloat = shiftedP * (STAGE_SCENES.length - 1);
      const idxA = Math.min(STAGE_SCENES.length - 1, Math.floor(sceneFloat));
      const idxB = Math.min(STAGE_SCENES.length - 1, idxA + 1);
      const blend = sceneFloat - idxA;

      const gridA = gridsRef.current[idxA] ?? gridsRef.current.find(Boolean) ?? null;
      const gridB = blend > 0.01 ? gridsRef.current[idxB] ?? gridA : null;

      // Precompute cover mapping scalars for gridA & optional gridB (zero per-cell object allocs)
      // Anchor upward-cosmos cleanly to the bottom edge so stems grow tall out of the viewport base
      let axStart = 0, axSpan = 1, ayStart = 0, aySpan = 1;
      if (gridA) {
        const imgAspectA = gridA.w / gridA.h;
        if (imgAspectA > boxAspect) {
          axSpan = boxAspect / imgAspectA;
          axStart =
            gridA.mode === 'upward-cosmos'
              ? Math.max(0, Math.min(1 - axSpan, 0.14))
              : (1 - axSpan) * 0.5;
        } else {
          aySpan = imgAspectA / boxAspect;
          ayStart = gridA.mode === 'upward-cosmos' ? 1 - aySpan : (1 - aySpan) * 0.5;
        }
      }
      let bxStart = 0, bxSpan = 1, byStart = 0, bySpan = 1;
      if (gridB) {
        const imgAspectB = gridB.w / gridB.h;
        if (imgAspectB > boxAspect) {
          bxSpan = boxAspect / imgAspectB;
          bxStart = (1 - bxSpan) * 0.5;
        } else {
          bySpan = imgAspectB / boxAspect;
          byStart = (1 - bySpan) * 0.5;
        }
      }

      for (let r = 0; r < rows; r++) {
        const ny = r / Math.max(1, rows - 1);
        const breezeHeightWeight = Math.max(0.15, 0.88 - ny * 0.55);
        const waveBase = Math.sin(ny * 3.8 + time * 0.65);

        for (let c = 0; c < cols; c++) {
          const nx = c / Math.max(1, cols - 1);
          let swayX = (waveBase + Math.sin(nx * 2.2 + time * 0.65) * 0.35) * 0.0022 * breezeHeightWeight;
          let swayY = Math.cos(nx * 4.2 - time * 0.52 + ny * 1.6) * 0.0011;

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

          if (gridA) {
            const gxA = Math.min(gridA.w - 1, Math.max(0, ((axStart + sx * axSpan) * gridA.w) | 0));
            const gyA = Math.min(gridA.h - 1, Math.max(0, ((ayStart + sy * aySpan) * gridA.h) | 0));
            const sIdxA = gyA * gridA.w + gxA;
            lum = gridA.data[sIdxA];
            petal = gridA.blossom[sIdxA];
            tone = gridA.toneGrid[sIdxA];

            if (gridB) {
              const gxB = Math.min(gridB.w - 1, Math.max(0, ((bxStart + sx * bxSpan) * gridB.w) | 0));
              const gyB = Math.min(gridB.h - 1, Math.max(0, ((byStart + sy * bySpan) * gridB.h) | 0));
              const sIdxB = gyB * gridB.w + gxB;
              lum = lum * (1 - blend) + gridB.data[sIdxB] * blend;
              petal = petal * (1 - blend) + gridB.blossom[sIdxB] * blend;
              if (blend >= 0.5) tone = gridB.toneGrid[sIdxB];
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

      const atlasCanvas = atlas.canvas;
      const padW = atlas.padW;
      const padH = atlas.padH;
      const halfPadW = (padW - cellW * dpr) * 0.5;
      const halfPadH = (padH - cellH * dpr) * 0.5;

      // Exact 1:1 native pixel copy — zero bilinear filtering blur!
      ctx.imageSmoothingEnabled = false;

      const isUpwardCosmos = gridA?.mode === 'upward-cosmos' && blend < 0.35;
      const edgeSens = isUpwardCosmos ? 0.14 : 0.12;
      const STEM_GRASS_RAMP = '  .,:;|/\\+#';
      const BLOSSOM_RAMP = isUpwardCosmos ? '  ·.:+*o✽✿' : '  ·.:o*✽✿@O';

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

          const isSharpStemRidge =
            isUpwardCosmos && edge > 0.32 && petalScore < 0.68 && ny > 0.36;
          const isFlowerCell =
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
          } else {
            const bright = adjLum > 0.34 || edge > 0.18 ? 1 : 0;
            toneRow = ny > 0.62 && cellHash < 20 ? 2 + bright : bright;
          }

          const gIdx = GLYPH_INDEX.get(finalGlyph) ?? 0;
          const destX = Math.round(c * cellW * dpr + waveOffsetX * dpr - halfPadW);
          const destY = Math.round(yPos + waveOffsetY * dpr - halfPadH);

          ctx.drawImage(
            atlasCanvas,
            gIdx * padW,
            toneRow * padH,
            padW,
            padH,
            destX,
            destY,
            padW,
            padH
          );
        }
      }

      // Render drifting interactive ASCII petals via fast Atlas blit
      const petals = petalsRef.current;
      if (petals.length > 0) {
        for (let i = 0; i < petals.length; i++) {
          const pt = petals[i];
          const toneRow = pt.tone === 'rose' ? 5 : pt.tone === 'zelyonka' ? 1 : 3;
          const gIdx = GLYPH_INDEX.get(pt.glyph) ?? 11;
          ctx.drawImage(
            atlasCanvas,
            gIdx * padW,
            toneRow * padH,
            padW,
            padH,
            Math.round(pt.x * width * dpr - padW * 0.5),
            Math.round(pt.y * height * dpr - padH * 0.5),
            padW,
            padH
          );
        }
      }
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
