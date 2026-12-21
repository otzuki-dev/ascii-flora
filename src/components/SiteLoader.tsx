import React, { useEffect, useRef, useState } from 'react';
import { UI_COPY } from '../data/uiCopy';
import { Locale } from '../utils/portfolioLogic';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

interface SiteLoaderProps {
  loaded: number;
  total: number;
  locale: Locale;
  isDark: boolean;
  onRevealComplete?: () => void;
}

type LoaderTone = 'stem' | 'mint' | 'purple' | 'rose' | 'champagne';
type LoaderLayer = 0 | 1 | 2;
type BloomKind = 'full' | 'star' | 'spray';

interface LoaderLeaf {
  t: number;
  side: -1 | 1;
}

interface LoaderSideBloom {
  t: number;
  side: -1 | 1;
  glyph: string;
  tone: LoaderTone;
  size: number;
  kind: BloomKind;
  accent: LoaderTone;
  seed: number;
}

interface LoaderStem {
  x: number;
  height: number;
  layer: LoaderLayer;
  glyphSize: number;
  phase: number;
  speed: number;
  sway: number;
  lean: number;
  glyphSeed: number;
  tone: LoaderTone;
  bloomTone: LoaderTone;
  bloomAccent: LoaderTone;
  bloomGlyph: string;
  bloomSize: number;
  bloomKind: BloomKind;
  bloomSeed: number;
  start: number;
  span: number;
  leaves: LoaderLeaf[];
  sideBloom: LoaderSideBloom | null;
}

interface LoaderBlade {
  x: number;
  height: number;
  glyphSize: number;
  phase: number;
  speed: number;
  sway: number;
  lean: number;
  start: number;
  span: number;
  tone: LoaderTone;
  glyphs: string[];
}

interface LoaderMote {
  x: number;
  y: number;
  rise: number;
  wobble: number;
  phase: number;
  size: number;
  alpha: number;
  glyph: string;
  tone: LoaderTone;
}

interface LoaderGarden {
  stemsByLayer: [LoaderStem[], LoaderStem[], LoaderStem[]];
  blades: LoaderBlade[];
}

const TAU = Math.PI * 2;

const PALETTES: Record<'light' | 'dark', Record<LoaderTone, string>> = {
  light: {
    stem: '#16654A',
    mint: '#147D5B',
    purple: '#6746C4',
    rose: '#B73F70',
    champagne: '#8E6B1E',
  },
  dark: {
    stem: '#4FCBA0',
    mint: '#6CE6BC',
    purple: '#C5AEFF',
    rose: '#FF92B6',
    champagne: '#F2E2BD',
  },
};

const BLOOM_SPECS: Array<{
  tone: LoaderTone;
  accent: LoaderTone;
  glyphs: string[];
  kind: BloomKind;
}> = [
  { tone: 'purple', accent: 'champagne', glyphs: ['❀', '✿', '✾'], kind: 'full' },
  { tone: 'rose', accent: 'champagne', glyphs: ['❁', '✿', '✾'], kind: 'full' },
  { tone: 'champagne', accent: 'mint', glyphs: ['✺', '✹', '✦'], kind: 'star' },
  { tone: 'mint', accent: 'purple', glyphs: ['✽', '❋', '✾'], kind: 'spray' },
];
const BLOOM_POOL = [0, 1, 2, 3, 0, 1, 2];

const STEM_PATTERNS = [
  ['|', ':', '|', ';', '|', '.'],
  ['|', '|', ':', '|', ';', '|'],
  ['|', '|', '|', ':', '|', ';'],
];

const MOTE_GLYPHS = ['·', '.', '✦', '*', ';'];

const STEM_ALPHAS = [0.3, 0.48, 0.72] as const;

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const hash = (value: number) => {
  const x = Math.sin(value * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const fontFor = (size: number) =>
  `700 ${size.toFixed(1)}px "JetBrains Mono", "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols 2", monospace`;

interface GlyphAtlas {
  canvas: HTMLCanvasElement;
  cell: number;
  font: number;
  index: Map<string, number>;
}

type GlyphAtlases = Record<LoaderTone, GlyphAtlas>;

const LOADER_TONES: LoaderTone[] = ['stem', 'mint', 'purple', 'rose', 'champagne'];
const ATLAS_GLYPHS = [
  '|',
  ':',
  ';',
  '.',
  "'",
  ',',
  '/',
  '\\',
  '✿',
  '✽',
  '✦',
  '*',
  '·',
  'o',
];
const SMALL_ATLAS_FONT = 48;
const LOADER_REVEAL_SECONDS = 4.2;
const LOADER_FINAL_HOLD_MS = 900;
const LOADER_REDUCED_MIN_MS = 4200;
const LOADER_REDUCED_PROGRESS_SECONDS = Math.max(
  0.1,
  (LOADER_REDUCED_MIN_MS - LOADER_FINAL_HOLD_MS) / 1000
);

const buildGlyphAtlas = (color: string, fontPx: number): GlyphAtlas => {
  const cell = Math.ceil(fontPx * 1.5);
  const canvas = document.createElement('canvas');
  canvas.width = cell * ATLAS_GLYPHS.length;
  canvas.height = cell;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.font = fontFor(fontPx);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    for (let i = 0; i < ATLAS_GLYPHS.length; i++) {
      ctx.fillText(ATLAS_GLYPHS[i], i * cell + cell * 0.5, cell * 0.5);
    }
  }
  return {
    canvas,
    cell,
    font: fontPx,
    index: new Map(ATLAS_GLYPHS.map((glyph, i) => [glyph, i])),
  };
};

const ATLAS_CACHE = new WeakMap<Record<LoaderTone, string>, GlyphAtlases>();

const buildGlyphAtlases = (palette: Record<LoaderTone, string>): GlyphAtlases => {
  const cached = ATLAS_CACHE.get(palette);
  if (cached) return cached;
  const atlases = {} as GlyphAtlases;
  for (const tone of LOADER_TONES) {
    atlases[tone] = buildGlyphAtlas(palette[tone], SMALL_ATLAS_FONT);
  }
  ATLAS_CACHE.set(palette, atlases);
  return atlases;
};

const MOTES: LoaderMote[] = Array.from({ length: 24 }, (_, index) => {
  const seed = 9000 + index * 7.91;
  const toneRoll = hash(seed + 5);
  return {
    x: hash(seed),
    y: hash(seed + 1),
    rise: 0.012 + hash(seed + 2) * 0.018,
    wobble: 0.5 + hash(seed + 3) * 0.8,
    phase: hash(seed + 4) * TAU,
    size: 8 + hash(seed + 6) * 5,
    alpha: 0.16 + hash(seed + 7) * 0.24,
    glyph: MOTE_GLYPHS[Math.floor(hash(seed + 8) * MOTE_GLYPHS.length)],
    tone:
      toneRoll < 0.34 ? 'purple' : toneRoll < 0.62 ? 'champagne' : toneRoll < 0.86 ? 'mint' : 'rose',
  };
});

const buildGarden = (width: number, height: number): LoaderGarden => {
  const compact = width < 640;
  const medium = width < 1024;
  const scale = compact ? 0.92 : medium ? 0.98 : Math.min(1.18, 0.94 + width / 5600);

  const layerCounts: [number, number, number] = compact
    ? [22, 13, 6]
    : medium
      ? [34, 20, 8]
      : [46, 27, 11];
  const layerSizes: [number, number, number] = [10 * scale, 14 * scale, 20 * scale];
  const heightRanges: Array<[number, number]> = [
    [0.16, 0.38],
    [0.32, 0.62],
    [0.5, 0.82],
  ];
  const startRanges: Array<[number, number]> = [
    [0.0, 0.12],
    [0.16, 0.28],
    [0.36, 0.46],
  ];
  const spanRanges: Array<[number, number]> = [
    [0.48, 0.56],
    [0.46, 0.54],
    [0.44, 0.52],
  ];

  const stemsByLayer: [LoaderStem[], LoaderStem[], LoaderStem[]] = [[], [], []];

  for (let layerIndex = 0; layerIndex < 3; layerIndex++) {
    const layer = layerIndex as LoaderLayer;
    const count = layerCounts[layer];
    const glyphSize = layerSizes[layer];
    const [minHeight, maxHeight] = heightRanges[layer];

    for (let i = 0; i < count; i++) {
      const seed = layer * 1000 + i * 17.31 + 3.7;
      const x = clamp01((i + 0.5 + (hash(seed) - 0.5) * 0.82) / count);
      const edge = Math.min(1, Math.abs(x - 0.5) * 2);
      const heightMul =
        layer === 2 ? 0.88 + edge * 0.16 : layer === 1 ? 0.94 + edge * 0.08 : 1;
      const heightPx = Math.min(
        height * 0.88,
        height * lerp(minHeight, maxHeight, hash(seed + 1)) * heightMul
      );

      const start =
        startRanges[layer][0] +
        hash(seed + 2) * (startRanges[layer][1] - startRanges[layer][0]);
      const span =
        spanRanges[layer][0] +
        hash(seed + 3) * (spanRanges[layer][1] - spanRanges[layer][0]);

      const spec = BLOOM_SPECS[BLOOM_POOL[Math.floor(hash(seed + 11) * BLOOM_POOL.length)]];
      const bloomSize = [1.52, 1.78, 2.02][layer] + hash(seed + 13) * 0.32;

      const leafRoll = hash(seed + 14);
      const leafCount =
        layer === 0
          ? leafRoll > 0.45
            ? 1
            : 0
          : layer === 1
            ? leafRoll > 0.3
              ? 2
              : 1
            : leafRoll > 0.35
              ? 3
              : 2;
      let leafSide: -1 | 1 = hash(seed + 15) > 0.5 ? 1 : -1;
      const leaves: LoaderLeaf[] = [];
      for (let j = 0; j < leafCount; j++) {
        const spanT = leafCount === 1 ? 0.5 : 0.22 + (j / (leafCount - 1)) * 0.42;
        const t = clamp01(spanT + (hash(seed + 16 + j) - 0.5) * 0.06);
        leaves.push({ t: Math.max(0.14, Math.min(0.76, t)), side: leafSide });
        leafSide = leafSide === 1 ? -1 : 1;
      }

      let sideBloom: LoaderSideBloom | null = null;
      if (layer > 0 && hash(seed + 24) < (layer === 2 ? 0.55 : 0.34)) {
        const sideSpec =
          BLOOM_SPECS[BLOOM_POOL[Math.floor(hash(seed + 25) * BLOOM_POOL.length)]];
        sideBloom = {
          t: 0.56 + hash(seed + 26) * 0.16,
          side: hash(seed + 27) > 0.5 ? 1 : -1,
          glyph: sideSpec.glyphs[Math.floor(hash(seed + 28) * sideSpec.glyphs.length)],
          tone: sideSpec.tone,
          size:
            layer === 2 ? 0.86 + hash(seed + 29) * 0.14 : 0.7 + hash(seed + 29) * 0.12,
          kind: sideSpec.kind,
          accent: sideSpec.accent,
          seed: Math.floor(hash(seed + 30) * 1000),
        };
      }

      stemsByLayer[layer].push({
        x,
        height: heightPx,
        layer,
        glyphSize,
        phase: hash(seed + 7) * TAU,
        speed: 0.55 + hash(seed + 8) * 0.45,
        sway:
          [4.2, 7, 10.5][layer] * (0.7 + hash(seed + 4) * 0.6) * Math.max(0.8, scale),
        lean: (hash(seed + 6) - 0.5) * 0.14,
        glyphSeed: Math.floor(hash(seed + 9) * 1000),
        tone: hash(seed + 10) > 0.86 ? 'mint' : 'stem',
        bloomTone: spec.tone,
        bloomAccent: spec.accent,
        bloomGlyph: spec.glyphs[Math.floor(hash(seed + 12) * spec.glyphs.length)],
        bloomSize,
        bloomKind: spec.kind,
        bloomSeed: Math.floor(hash(seed + 31) * 1000),
        start,
        span,
        leaves,
        sideBloom,
      });
    }
  }

  const bladeCount = compact ? 30 : medium ? 44 : 58;
  const blades: LoaderBlade[] = [];
  for (let i = 0; i < bladeCount; i++) {
    const seed = 7000 + i * 13.7;
    const x = clamp01((i + 0.5 + (hash(seed) - 0.5) * 0.86) / bladeCount);
    const heightPx = height * (0.035 + hash(seed + 1) * 0.07);
    const glyphSize = (7.5 + hash(seed + 2) * 2.5) * Math.max(0.82, scale);
    const glyphCount = Math.max(2, Math.ceil(heightPx / (glyphSize * 1.08)));
    const glyphs = Array.from({ length: glyphCount }, (_, j) => {
      if (j === glyphCount - 1) return hash(seed + j + 11) > 0.5 ? "'" : ',';
      const r = hash(seed + j * 2.3 + 17);
      return r < 0.42 ? '|' : r < 0.68 ? ';' : r < 0.86 ? ':' : '.';
    });
    blades.push({
      x,
      height: heightPx,
      glyphSize,
      phase: hash(seed + 3) * TAU,
      speed: 0.65 + hash(seed + 4) * 0.5,
      sway: (3 + hash(seed + 5) * 4) * Math.max(0.85, scale),
      lean: (hash(seed + 6) - 0.5) * 0.16,
      start: hash(seed + 7) * 0.18,
      span: 0.32 + hash(seed + 8) * 0.24,
      tone: hash(seed + 9) > 0.9 ? 'champagne' : hash(seed + 10) > 0.72 ? 'mint' : 'stem',
      glyphs,
    });
  }

  return { stemsByLayer, blades };
};

interface GardenSprite {
  canvas: HTMLCanvasElement;
  logicalWidth: number;
  logicalHeight: number;
  minX: number;
  minY: number;
  maxY: number;
  dpr: number;
}

interface SpriteBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const createSprite = (
  { minX, minY, maxX, maxY }: SpriteBounds,
  dpr: number,
  paint: (ctx: CanvasRenderingContext2D) => void
): GardenSprite => {
  const logicalWidth = maxX - minX;
  const logicalHeight = maxY - minY;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(logicalWidth * dpr));
  canvas.height = Math.max(1, Math.ceil(logicalHeight * dpr));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, -minX * dpr, -minY * dpr);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    paint(ctx);
  }
  return { canvas, logicalWidth, logicalHeight, minX, minY, maxY, dpr };
};

// Pre-render each stem and blade once so per-frame motion costs one image blit per plant.
const buildStemSprite = (
  stem: LoaderStem,
  palette: Record<LoaderTone, string>,
  dpr: number
): GardenSprite => {
  const size = stem.glyphSize;
  const height = stem.height;
  const segments = Math.max(2, Math.ceil(height / (size * 1.04)));
  const pattern = STEM_PATTERNS[stem.layer];
  const margin = size * 1.25;
  const xAt = (t: number) => stem.lean * height * Math.pow(t, 1.65);

  let minX = Math.min(0, stem.lean * height) - margin;
  let maxX = Math.max(0, stem.lean * height) + margin;
  for (const leaf of stem.leaves) {
    const lx = xAt(leaf.t) + leaf.side * size * 0.64;
    minX = Math.min(minX, lx - margin);
    maxX = Math.max(maxX, lx + margin);
  }
  if (stem.sideBloom) {
    const side = stem.sideBloom;
    const bx = xAt(side.t) + side.side * size * 2.35 * 0.55;
    minX = Math.min(minX, bx - margin);
    maxX = Math.max(maxX, bx + margin);
  }

  return createSprite(
    {
      minX: Math.floor(minX - 2),
      maxX: Math.ceil(maxX + 2),
      minY: Math.floor(-height - size - 2),
      maxY: Math.ceil(size + 2),
    },
    dpr,
    (ctx) => {
      ctx.font = fontFor(size);
      ctx.fillStyle = palette[stem.tone];
      for (let i = 0; i < segments; i++) {
        const t = (i + 0.55) / segments;
        ctx.globalAlpha = 0.58 + 0.42 * t;
        ctx.fillText(
          pattern[(i + stem.glyphSeed) % pattern.length],
          xAt(t),
          -height * t
        );
      }

      const stemAlpha = STEM_ALPHAS[stem.layer];
      ctx.fillStyle = palette.mint;
      ctx.globalAlpha = Math.min(1, stemAlpha * 1.15) / stemAlpha;
      for (const leaf of stem.leaves) {
        ctx.fillText(
          leaf.side < 0 ? '\\' : '/',
          xAt(leaf.t) + leaf.side * size * 0.64,
          -height * leaf.t + size * 0.02
        );
      }
    }
  );
};

const buildBloomSprite = (
  kind: BloomKind,
  glyph: string,
  tone: LoaderTone,
  accent: LoaderTone,
  size: number,
  seed: number,
  palette: Record<LoaderTone, string>,
  dpr: number
): GardenSprite => {
  const s = Math.max(8, size);
  const half = Math.ceil(s * (kind === 'spray' ? 1.65 : 1.5)) + 2;
  const rand = (offset: number) => hash(seed + offset * 13.37);

  return createSprite(
    { minX: -half, maxX: half, minY: -half, maxY: half },
    dpr,
    (ctx) => {
      const paint = (
        mark: string,
        x: number,
        y: number,
        fontPx: number,
        alpha: number,
        color: LoaderTone,
        rotation = 0,
        stretchX = 1,
        stretchY = 1
      ) => {
        ctx.save();
        ctx.translate(x, y);
        if (rotation !== 0) ctx.rotate(rotation);
        if (stretchX !== 1 || stretchY !== 1) ctx.scale(stretchX, stretchY);
        ctx.globalAlpha = alpha;
        ctx.font = fontFor(fontPx);
        ctx.fillStyle = palette[color];
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mark, 0, 0);
        ctx.restore();
      };

      const sparkles = (count: number) => {
        for (let i = 0; i < count; i++) {
          const angle = rand(50 + i * 4) * TAU;
          const radius = s * (1.02 + rand(51 + i * 4) * 0.3);
          const dot = i % 2 === 0;
          paint(
            dot ? '✦' : '·',
            Math.cos(angle) * radius,
            Math.sin(angle) * radius,
            s * (dot ? 0.3 : 0.5),
            0.32 + rand(52 + i * 4) * 0.2,
            accent,
            angle,
            dot ? 1 : 1.8,
            dot ? 1 : 0.7
          );
        }
      };

      const petal = (
        x: number,
        y: number,
        rx: number,
        ry: number,
        angle: number,
        alpha: number
      ) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = palette[tone];
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      };

      const stamen = (
        x: number,
        y: number,
        radius: number,
        alpha: number,
        color: LoaderTone = accent
      ) => {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = palette[color];
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, TAU);
        ctx.fill();
        ctx.restore();
      };

      if (kind === 'spray') {
        const florets: Array<[number, number, number]> = [
          [-0.62, 0.18, 0.52],
          [0.52, 0.3, 0.46],
          [-0.25, -0.42, 0.56],
          [0.28, -0.48, 0.5],
          [0.05, 0.5, 0.44],
          [0.0, -0.02, 0.68],
        ];
        for (let i = 0; i < florets.length; i++) {
          const [offsetX, offsetY, scale] = florets[i];
          const fx = (offsetX + (rand(100 + i * 6) - 0.5) * 0.18) * s;
          const fy = (offsetY + (rand(101 + i * 6) - 0.5) * 0.18) * s;
          const fs = s * scale;
          for (let petalIndex = 0; petalIndex < 5; petalIndex++) {
            const angle = (petalIndex / 5) * TAU + rand(110 + i * 6 + petalIndex) * 0.45;
            petal(
              fx + Math.cos(angle) * fs * 0.2,
              fy + Math.sin(angle) * fs * 0.2,
              fs * 0.24,
              fs * 0.11,
              angle,
              0.5 + rand(115 + i * 6 + petalIndex) * 0.16
            );
          }
          stamen(fx, fy, fs * 0.1, 0.92);
          if (i === florets.length - 1) {
            paint(glyph, fx, fy, fs * 0.52, 0.55, tone);
          }
        }
        sparkles(3);
        return;
      }

      if (kind === 'star') {
        const outerPetals = 10;
        for (let i = 0; i < outerPetals; i++) {
          const angle = (i / outerPetals) * TAU + (rand(2 + i) - 0.5) * 0.12;
          petal(
            Math.cos(angle) * s * 0.36,
            Math.sin(angle) * s * 0.36,
            s * 0.3,
            s * (0.065 + rand(20 + i) * 0.02),
            angle,
            0.55 + rand(20 + i) * 0.16
          );
        }
        for (let i = 0; i < 7; i++) {
          const angle = (i / 7) * TAU + 0.24 + (rand(30 + i) - 0.5) * 0.12;
          petal(
            Math.cos(angle) * s * 0.2,
            Math.sin(angle) * s * 0.2,
            s * 0.17,
            s * 0.05,
            angle,
            0.78
          );
        }
        paint(glyph, 0, 0, s * 0.8, 0.94, tone);
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * TAU + rand(40 + i) * 0.25;
          stamen(Math.cos(angle) * s * 0.24, Math.sin(angle) * s * 0.24, s * 0.04, 0.95);
        }
        stamen(0, 0, s * 0.1, 1);
        sparkles(3);
        return;
      }

      const outerPetals = 7;
      for (let i = 0; i < outerPetals; i++) {
        const angle = (i / outerPetals) * TAU + rand(60 + i) * 0.2;
        petal(
          Math.cos(angle) * s * 0.42,
          Math.sin(angle) * s * 0.42,
          s * 0.32,
          s * (0.16 + rand(70 + i) * 0.04),
          angle,
          0.4 + rand(75 + i) * 0.12
        );
      }
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * TAU + 0.4 + rand(80 + i) * 0.2;
        petal(
          Math.cos(angle) * s * 0.24,
          Math.sin(angle) * s * 0.24,
          s * 0.22,
          s * 0.12,
          angle,
          0.68
        );
      }
      paint(glyph, 0, 0, s * 0.94, 0.96, tone);
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * TAU + rand(95 + i) * 0.25;
        stamen(Math.cos(angle) * s * 0.23, Math.sin(angle) * s * 0.23, s * 0.04, 0.9);
      }
      stamen(0, 0, s * 0.1, 0.98);
      sparkles(3);
    }
  );
};

const buildBladeSprite = (
  blade: LoaderBlade,
  palette: Record<LoaderTone, string>,
  dpr: number
): GardenSprite => {
  const size = blade.glyphSize;
  const height = blade.height;
  const total = blade.glyphs.length;
  const margin = size * 1.25;
  const xAt = (t: number) => blade.lean * height * Math.pow(t, 1.7);

  return createSprite(
    {
      minX: Math.floor(Math.min(0, blade.lean * height) - margin - 2),
      maxX: Math.ceil(Math.max(0, blade.lean * height) + margin + 2),
      minY: Math.floor(-height - size - 2),
      maxY: Math.ceil(size + 2),
    },
    dpr,
    (ctx) => {
      ctx.font = fontFor(size);
      ctx.fillStyle = palette[blade.tone];
      for (let i = 0; i < total; i++) {
        const t = (i + 0.55) / total;
        ctx.globalAlpha = 0.5 + 0.5 * t;
        ctx.fillText(blade.glyphs[i], xAt(t), -height * t);
      }
    }
  );
};

interface GardenSpriteBundle {
  garden: LoaderGarden;
  stemSprites: Map<LoaderStem, GardenSprite>;
  bloomSprites: Map<LoaderStem, GardenSprite>;
  sideBloomSprites: Map<LoaderStem, GardenSprite>;
  bladeSprites: Map<LoaderBlade, GardenSprite>;
}

const GARDEN_SPRITE_CACHE = new Map<string, GardenSpriteBundle>();

export const SiteLoader: React.FC<SiteLoaderProps> = ({
  loaded,
  total,
  locale,
  isDark,
  onRevealComplete,
}) => {
  const copy = UI_COPY[locale].loader;
  const safeTotal = Math.max(1, total);
  const safeLoaded = Math.max(0, Math.min(loaded, safeTotal));
  const progress = safeLoaded / safeTotal;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const targetRef = useRef(progress);
  const shownRef = useRef(0);
  const displayPercentRef = useRef(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const timeRef = useRef(0.6);
  const onRevealCompleteRef = useRef(onRevealComplete);
  const mountedAtRef = useRef<number>(
    typeof performance !== 'undefined' ? performance.now() : 0
  );
  const displayedStage = Math.min(
    safeTotal,
    Math.max(1, Math.ceil((displayPercent / 100) * safeTotal))
  );

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    setReducedMotion(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    onRevealCompleteRef.current = onRevealComplete;
  }, [onRevealComplete]);

  useEffect(() => {
    targetRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTES[isDark ? 'dark' : 'light'];
    const atlases = buildGlyphAtlases(palette);
    const stemAlphas = STEM_ALPHAS;
    const bloomAlphas = [0.58, 0.8, 0.96];
    const bladeAlpha = isDark ? 0.34 : 0.3;

    const drawGlyph = (glyph: string, x: number, y: number, size: number, tone: LoaderTone) => {
      const atlas = atlases[tone];
      const index = atlas.index.get(glyph);
      if (index === undefined) return;
      const dest = atlas.cell * (size / atlas.font);
      ctx.drawImage(
        atlas.canvas,
        index * atlas.cell,
        0,
        atlas.cell,
        atlas.cell,
        x - dest * 0.5,
        y - dest * 0.5,
        dest,
        dest
      );
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let sized = false;
    let garden: LoaderGarden = { stemsByLayer: [[], [], []], blades: [] };
    let stemSprites = new Map<LoaderStem, GardenSprite>();
    let bloomSprites = new Map<LoaderStem, GardenSprite>();
    let sideBloomSprites = new Map<LoaderStem, GardenSprite>();
    let bladeSprites = new Map<LoaderBlade, GardenSprite>();
    let groundGradient: CanvasGradient | null = null;
    let rafId = 0;
    let lastTs = performance.now();
    let disposed = false;

    const drawSpriteSlice = (
      sprite: GardenSprite,
      baseX: number,
      baseY: number,
      topY: number,
      shear: number,
      alpha: number
    ) => {
      const clampedTop = Math.max(topY, sprite.minY);
      if (clampedTop >= sprite.maxY) return;
      const sy = (clampedTop - sprite.minY) * sprite.dpr;
      const sh = sprite.canvas.height - sy;
      if (sh <= 0) return;
      ctx.save();
      ctx.translate(baseX, baseY);
      ctx.transform(1, 0, shear, 1, 0, 0);
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        sprite.canvas,
        0,
        sy,
        sprite.canvas.width,
        sh,
        sprite.minX,
        clampedTop,
        sprite.logicalWidth,
        sprite.maxY - clampedTop
      );
      ctx.restore();
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const nextWidth = Math.max(320, Math.round(rect.width || window.innerWidth));
      const nextHeight = Math.max(320, Math.round(rect.height || window.innerHeight));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (sized && nextWidth === width && nextHeight === height && nextDpr === dpr) return;
      sized = true;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      const cacheKey = `${isDark ? 'd' : 'l'}:${width}x${height}@${dpr}`;
      const cached = GARDEN_SPRITE_CACHE.get(cacheKey);
      if (cached) {
        garden = cached.garden;
        stemSprites = cached.stemSprites;
        bloomSprites = cached.bloomSprites;
        sideBloomSprites = cached.sideBloomSprites;
        bladeSprites = cached.bladeSprites;
      } else {
        garden = buildGarden(width, height);
        stemSprites = new Map();
        bloomSprites = new Map();
        sideBloomSprites = new Map();
        for (const layerStems of garden.stemsByLayer) {
          for (const stem of layerStems) {
            stemSprites.set(stem, buildStemSprite(stem, palette, dpr));
            bloomSprites.set(
              stem,
              buildBloomSprite(
                stem.bloomKind,
                stem.bloomGlyph,
                stem.bloomTone,
                stem.bloomAccent,
                stem.glyphSize * stem.bloomSize,
                stem.bloomSeed,
                palette,
                dpr
              )
            );
            if (stem.sideBloom) {
              const side = stem.sideBloom;
              sideBloomSprites.set(
                stem,
                buildBloomSprite(
                  side.kind,
                  side.glyph,
                  side.tone,
                  side.accent,
                  stem.glyphSize * side.size,
                  side.seed,
                  palette,
                  dpr
                )
              );
            }
          }
        }
        bladeSprites = new Map();
        for (const blade of garden.blades) {
          bladeSprites.set(blade, buildBladeSprite(blade, palette, dpr));
        }
        GARDEN_SPRITE_CACHE.set(cacheKey, {
          garden,
          stemSprites,
          bloomSprites,
          sideBloomSprites,
          bladeSprites,
        });
        if (GARDEN_SPRITE_CACHE.size > 2) {
          const oldest = GARDEN_SPRITE_CACHE.keys().next().value;
          if (oldest !== undefined) GARDEN_SPRITE_CACHE.delete(oldest);
        }
      }

      const gradient = ctx.createLinearGradient(0, height * 0.62, 0, height);
      if (isDark) {
        gradient.addColorStop(0, 'rgba(7, 12, 10, 0)');
        gradient.addColorStop(1, 'rgba(108, 230, 188, 0.085)');
      } else {
        gradient.addColorStop(0, 'rgba(244, 247, 245, 0)');
        gradient.addColorStop(1, 'rgba(20, 110, 80, 0.085)');
      }
      groundGradient = gradient;
    };

    const drawScene = (time: number, staticMode: boolean) => {
      if (width <= 0 || height <= 0) return;
      const shown = staticMode ? 1 : shownRef.current;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;

      if (groundGradient) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = groundGradient;
        ctx.fillRect(0, height * 0.62, width, height * 0.38);
      }

      // Low meadow blades form a dense, living ground cover from the first frame.
      for (const blade of garden.blades) {
        const sprite = bladeSprites.get(blade);
        if (!sprite) continue;
        const raw = clamp01((shown - blade.start) / blade.span);
        const local = 0.42 + 0.58 * easeOutCubic(raw);
        const wind =
          Math.sin(time * blade.speed + blade.phase + blade.x * 3.1) * blade.sway +
          Math.sin(time * blade.speed * 0.5 + blade.phase * 1.4) * blade.sway * 0.35;
        const baseX = blade.x * width;
        const baseY = height + blade.glyphSize * 0.4;
        const gust = wind * Math.pow(local, 0.7);
        drawSpriteSlice(
          sprite,
          baseX,
          baseY,
          -blade.height * local,
          -gust / blade.height,
          bladeAlpha
        );
      }

      // Stems rise back-to-front so foreground blooms overlap softer background layers.
      for (let layerIndex = 0; layerIndex < 3; layerIndex++) {
        const layer = layerIndex as LoaderLayer;
        const stemAlpha = stemAlphas[layer];
        const bloomAlpha = bloomAlphas[layer];

        for (const stem of garden.stemsByLayer[layer]) {
          const sprite = stemSprites.get(stem);
          if (!sprite) continue;
          const raw = clamp01((shown - stem.start) / stem.span);
          const local = easeOutCubic(raw);
          if (local <= 0.002) continue;

          const size = stem.glyphSize;
          const wind =
            Math.sin(time * stem.speed + stem.phase + stem.x * 2.6) * stem.sway +
            Math.sin(time * stem.speed * 0.47 + stem.phase * 1.7) * stem.sway * 0.34;
          const baseX = stem.x * width;
          const baseY = height + size * 0.45;
          const gust = wind * Math.pow(local, 0.65);
          drawSpriteSlice(
            sprite,
            baseX,
            baseY,
            -stem.height * local,
            -gust / stem.height,
            stemAlpha
          );
          const pointX = (t: number) =>
            baseX + (stem.lean * stem.height + wind) * Math.pow(t, 1.65);
          const pointY = (t: number) => baseY - stem.height * t;

          const side = stem.sideBloom;
          if (side && local > side.t + 0.01) {
            const grow = easeOutCubic(clamp01((local - side.t) / 0.3));
            const attachX = pointX(side.t);
            const attachY = pointY(side.t);
            const tipX = attachX + side.side * size * 2.35 * grow;
            const tipY = attachY - size * 1.38 * grow;
            ctx.globalAlpha = stemAlpha * 0.95 * grow;
            drawGlyph(
              side.side < 0 ? '\\' : '/',
              attachX + (tipX - attachX) * 0.55,
              attachY + (tipY - attachY) * 0.55,
              size,
              stem.tone
            );
            const sideAlpha = clamp01((local - side.t - 0.06) / 0.22) * (0.55 + 0.45 * grow);
            const sideSprite = sideBloomSprites.get(stem);
            if (sideAlpha > 0.01 && sideSprite) {
              const sideScale = 0.74 + 0.26 * grow;
              ctx.globalAlpha = Math.min(1, bloomAlpha * sideAlpha * 1.15);
              ctx.drawImage(
                sideSprite.canvas,
                tipX + sideSprite.minX * sideScale,
                tipY - size * 0.45 + sideSprite.minY * sideScale,
                sideSprite.logicalWidth * sideScale,
                sideSprite.logicalHeight * sideScale
              );
            }
          }

          if (local > 0.1) {
            const topX = pointX(local);
            const topY = pointY(local);
            const bloom = smoothstep(0.68, 0.985, local);

            if (bloom < 0.995) {
              const budAlpha = clamp01(local / 0.2) * (1 - bloom);
              if (budAlpha > 0.015) {
                ctx.globalAlpha = bloomAlpha * 0.62 * budAlpha;
                drawGlyph(local < 0.4 ? '·' : 'o', topX, topY, size * 0.94, stem.bloomTone);
              }
            }

            if (bloom > 0.01) {
              const bloomSprite = bloomSprites.get(stem);
              if (bloomSprite) {
                const bloomScale = 0.72 + 0.28 * bloom;
                ctx.globalAlpha = Math.min(1, bloomAlpha * bloom * 1.08);
                ctx.drawImage(
                  bloomSprite.canvas,
                  topX + bloomSprite.minX * bloomScale,
                  topY + bloomSprite.minY * bloomScale,
                  bloomSprite.logicalWidth * bloomScale,
                  bloomSprite.logicalHeight * bloomScale
                );
              }
            }
          }
        }
      }

      // Drifting pollen motes add a soft, continuous layer of motion.
      const moteSize = 9.5 * Math.max(0.85, Math.min(1.2, width / 1500));
      for (const mote of MOTES) {
        const yRaw = (mote.y - time * mote.rise) % 1;
        const y = (yRaw < 0 ? yRaw + 1 : yRaw) * height;
        const xRaw = mote.x + Math.sin(time * mote.wobble + mote.phase) * 0.018;
        const x = (((xRaw % 1) + 1) % 1) * width;
        ctx.globalAlpha = mote.alpha * (0.72 + 0.28 * Math.sin(time * 0.8 + mote.phase));
        drawGlyph(mote.glyph, x, y, moteSize, mote.tone);
      }

      ctx.globalAlpha = 1;
    };

    const applyProgress = (value: number) => {
      const next = Math.round(value * 100);
      if (next !== displayPercentRef.current) {
        displayPercentRef.current = next;
        setDisplayPercent(next);
      }
    };

    const observer = new ResizeObserver(() => {
      resize();
      drawScene(reducedMotion ? 0.8 : timeRef.current, reducedMotion);
    });

    resize();
    observer.observe(root);
    drawScene(reducedMotion ? 0.8 : timeRef.current, reducedMotion);

    let fullShownAt: number | null = null;
    let completed = false;
    const revealSeconds = reducedMotion
      ? LOADER_REDUCED_PROGRESS_SECONDS
      : LOADER_REVEAL_SECONDS;
    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const rawDt = Math.max(0, (now - lastTs) / 1000);
      const dt = Math.min(0.05, rawDt);
      const revealDt = Math.min(0.25, rawDt);
      lastTs = now;
      if (document.hidden) return;
      if (!reducedMotion) timeRef.current += dt;
      const target = targetRef.current;
      const current = shownRef.current;
      shownRef.current = current < 1 ? Math.min(1, current + revealDt / revealSeconds) : 1;
      applyProgress(shownRef.current);

      if (shownRef.current >= 1 - 0.0005 && target >= 1) {
        if (fullShownAt === null) fullShownAt = now;
        const minHold = Math.max(
          LOADER_FINAL_HOLD_MS,
          LOADER_REDUCED_MIN_MS - (now - mountedAtRef.current)
        );
        if (!completed && now - fullShownAt >= minHold) {
          completed = true;
          onRevealCompleteRef.current?.();
        }
      } else {
        fullShownAt = null;
      }

      if (!reducedMotion) drawScene(timeRef.current, false);
    };
    rafId = requestAnimationFrame(tick);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!disposed && reducedMotion) drawScene(0.8, true);
      });
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [isDark, reducedMotion]);

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      data-testid="site-loader"
      className="retro-grid-bg fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-[#F4F7F5] dark:bg-[#070C0A] px-4 py-8 sm:px-8"
    >
      <div
        aria-hidden="true"
        data-testid="loader-garden"
        className="loader-garden absolute inset-0 z-0"
      >
        <canvas
          ref={canvasRef}
          data-testid="loader-canvas"
          className="block h-full w-full"
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_50%_48%,rgba(250,253,251,0.6)_0%,rgba(250,253,251,0.08)_42%,rgba(244,247,245,0.46)_100%)] dark:bg-[radial-gradient(ellipse_at_50%_48%,rgba(13,21,18,0.64)_0%,rgba(7,12,10,0.08)_42%,rgba(7,12,10,0.56)_100%)]"
      />

      <div className="relative z-10 w-full max-w-2xl border border-[#101915]/18 dark:border-[#ECF4EF]/18 bg-[#FAFDFB]/88 dark:bg-[#0B1410]/88 px-6 py-6 shadow-[0_28px_90px_-32px_rgba(16,25,21,0.45)] backdrop-blur-md sm:px-9 sm:py-8">
        <CornerNodes variant="mint-iris" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <HellenicFloralMark className="h-5 w-5 shrink-0 text-[#6746C4] dark:text-[#C5AEFF]" />
            <span className="truncate font-mono-code text-xs text-[#147D5B] dark:text-[#6CE6BC]">
              {copy.hint}
            </span>
          </div>
          <span className="shrink-0 font-mono-code text-xs text-[#3D5148] dark:text-[#9DB3A8]">
            {displayedStage}/{safeTotal}
          </span>
        </div>

        <div className="relative z-10 mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <p className="font-serif-editorial text-[clamp(1.55rem,3.1vw,2.45rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
            {copy.label}
          </p>
          <span
            aria-hidden="true"
            className="inline-block min-w-[4.3ch] shrink-0 text-right font-mono-code text-4xl font-semibold leading-none tabular-nums text-[#6746C4] dark:text-[#C5AEFF] sm:text-5xl"
          >
            {displayPercent}%
          </span>
        </div>

        <div
          role="progressbar"
          aria-label={copy.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={displayPercent}
          aria-valuetext={`${displayPercent}%`}
          className="loader-progress-track relative z-10 mt-6 h-4 overflow-hidden border border-[#101915]/15 bg-[#101915]/8 dark:border-[#ECF4EF]/15 dark:bg-[#ECF4EF]/8 sm:mt-7"
        >
          <div
            className="loader-progress-fill h-full bg-gradient-to-r from-[#58D5A7] via-[#6CE6BC] to-[#C5AEFF] dark:from-[#3FC999] dark:via-[#6CE6BC] dark:to-[#C5AEFF]"
            style={{ width: `${displayPercent}%` }}
          />
        </div>

        <div className="relative z-10 mt-4 flex items-center justify-between gap-4">
          <span
            aria-hidden="true"
            className="loader-glyphs font-mono-code text-sm text-[#6746C4] dark:text-[#C5AEFF]"
          >
            ❀ ✿ ❁ ✽ ✾ ✦
          </span>
          <span className="font-mono-code text-[10px] uppercase tracking-[0.18em] text-[#3D5148] dark:text-[#9DB3A8]">
            ASCII · {String(displayedStage).padStart(2, '0')}/{String(safeTotal).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};
