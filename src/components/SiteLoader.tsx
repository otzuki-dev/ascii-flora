import React, { useEffect, useRef, useState } from 'react';
import { UI_COPY } from '../data/uiCopy';
import { Locale } from '../utils/portfolioLogic';
import { CornerNodes, HellenicFloralMark } from './ArchitecturalFrame';

interface SiteLoaderProps {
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
    stem: '#063C2A',
    mint: '#0A533B',
    purple: '#281278',
    rose: '#7A1237',
    champagne: '#6B4206',
  },
  dark: {
    stem: '#5CE0B2',
    mint: '#74F0C6',
    purple: '#CDB6FF',
    rose: '#FF95BA',
    champagne: '#F4E4BE',
  },
};

const BLOOM_SPECS: Array<{
  tone: LoaderTone;
  accent: LoaderTone;
  glyphs: string[];
  kind: BloomKind;
}> = [
  { tone: 'purple', accent: 'champagne', glyphs: ['✿', '✽', '*'], kind: 'full' },
  { tone: 'rose', accent: 'champagne', glyphs: ['✿', '✽', '*'], kind: 'full' },
  { tone: 'champagne', accent: 'mint', glyphs: ['*', '✽', '+'], kind: 'star' },
  { tone: 'mint', accent: 'purple', glyphs: ['✿', '*', '+'], kind: 'spray' },
];
const BLOOM_POOL = [0, 1, 2, 3, 0, 1, 2];

const MOTE_GLYPHS = ['·', '.', '✦', '*', ';'];

const STEM_ALPHAS = [0.52, 0.7, 0.9] as const;

const ASCII_FILL_RAMP = ['.', ',', ':', ';', '+', '*', 'o', '0', '#', '%', '@', '&'];
const ASCII_CORE_MARKS = ['@', '%', '#', '&', '✿', '✽', '*', '+'];

const densityGlyph = (density: number, roll: number): string => {
  const value = clamp01(density) * (ASCII_FILL_RAMP.length - 1) + (roll - 0.5) * 1.15;
  const index = Math.max(0, Math.min(ASCII_FILL_RAMP.length - 1, Math.round(value)));
  return ASCII_FILL_RAMP[index];
};

const slopeGlyph = (dx: number, dy: number): string => {
  const product = dx * dy;
  if (product < -0.16) return '/';
  if (product > 0.16) return '\\';
  return Math.abs(dy) >= Math.abs(dx) ? '|' : '-';
};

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

const stampAtlasGlyph = (
  ctx: CanvasRenderingContext2D,
  atlas: GlyphAtlas,
  mark: string,
  x: number,
  y: number,
  cell: number,
  alpha: number
) => {
  const index = atlas.index.get(mark);
  if (index === undefined) return;
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.drawImage(
    atlas.canvas,
    index * atlas.cell,
    0,
    atlas.cell,
    atlas.cell,
    x - cell * 0.5,
    y - cell * 0.5,
    cell,
    cell
  );
};

interface RosetteOptions {
  petalCount: number;
  layers: 1 | 2 | 3;
  pointed: boolean;
  rotation: number;
  alpha: number;
  seed: number;
  centerGlyph: string;
}

const drawRosette = (
  ctx: CanvasRenderingContext2D,
  atlases: GlyphAtlases,
  cx: number,
  cy: number,
  radius: number,
  cell: number,
  tone: LoaderTone,
  accent: LoaderTone,
  options: RosetteOptions
) => {
  const { petalCount, layers, pointed, rotation, alpha, seed, centerGlyph } = options;
  const defs =
    layers === 3
      ? [
          { scale: 1, count: petalCount, rot: rotation, alpha: 0.86, round: !pointed },
          {
            scale: 0.72,
            count: Math.max(5, petalCount - 1),
            rot: rotation + Math.PI / petalCount,
            alpha: 0.92,
            round: !pointed,
          },
          {
            scale: 0.45,
            count: Math.max(4, petalCount - 2),
            rot: rotation + 0.35,
            alpha: 0.96,
            round: true,
          },
        ]
      : layers === 2
        ? [
            { scale: 1, count: petalCount, rot: rotation, alpha: 0.88, round: !pointed },
            {
              scale: 0.58,
              count: Math.max(5, petalCount - 1),
              rot: rotation + Math.PI / petalCount,
              alpha: 0.95,
              round: !pointed,
            },
          ]
        : [{ scale: 1, count: petalCount, rot: rotation, alpha: 0.94, round: !pointed }];

  for (const def of defs) {
    const layerRadius = radius * def.scale;
    const limit = Math.ceil((layerRadius + cell * 0.5) / cell);
    const layerSeed = seed + def.scale * 91.7;

    for (let gy = -limit; gy <= limit; gy++) {
      const y = gy * cell;
      for (let gx = -limit; gx <= limit; gx++) {
        const x = gx * cell;
        const r = Math.hypot(x, y);
        if (r < cell * 0.35 || r > layerRadius * 1.03) continue;
        const rho = r / layerRadius;
        const theta = Math.atan2(y, x);
        const phase = ((theta + def.rot) / TAU) * def.count;
        const sectorIndex = Math.floor(phase);
        const signed = phase - sectorIndex - 0.5;
        const f = Math.abs(signed) * 2;
        const petalIndex = ((sectorIndex % def.count) + def.count) % def.count;
        const petalRoll = hash(layerSeed + petalIndex * 9.71);
        const roll = hash(layerSeed + gx * 12.9898 + gy * 78.233 + 5.7);
        let across = 0;

        if (def.round) {
          const profile = Math.sin(Math.PI * Math.pow(clamp01(rho), 0.86));
          if (profile <= 0.001) continue;
          const ruffle =
            (0.06 * Math.sin(rho * 19 + petalIndex * 1.7 + layerSeed * 0.05) +
              0.035 * Math.sin(rho * 33 + petalIndex * 0.6)) *
            smoothstep(0.2, 0.78, rho);
          const halfSpan = Math.min(
            0.98,
            Math.max(0.04, (0.94 * Math.pow(profile, 0.74) + ruffle) * (0.9 + 0.12 * petalRoll))
          );
          if (f > halfSpan) continue;
          across = f / halfSpan;
        } else {
          const boundary =
            layerRadius * (1 - 0.88 * Math.pow(f, 1.35)) * (0.88 + 0.12 * petalRoll);
          if (r > boundary || rho < 0.07) continue;
          across = f;
        }

        const edgeProx = 1 - across;
        const tipFade = smoothstep(1.02, def.round ? 0.74 : 0.55, rho);
        const baseFade = smoothstep(0.02, 0.14, rho);
        const edgeDist = def.round
          ? 1
          : Math.max(0, 1 - rho / Math.max(0.001, 1 - 0.88 * Math.pow(f, 1.35)));
        if (edgeProx < 0.14 && roll < 0.2) continue;
        if (!def.round && edgeDist > 0 && edgeDist < 0.1 && roll < 0.25) continue;

        let mark = '';
        let glyphTone: LoaderTone = tone;
        let cellAlpha = alpha * def.alpha * (0.88 + 0.16 * roll);
        const veinBand = def.round ? across < 0.18 : across < 0.16;
        const nearRim = def.round ? across > 0.9 : across > 0.82;

        if (veinBand && rho > 0.2 && rho < 0.93 && roll > 0.22) {
          mark = slopeGlyph(Math.cos(theta), Math.sin(theta));
          cellAlpha *= 0.86;
        } else {
          const density =
            baseFade *
              (0.2 +
                0.1 * tipFade +
                (def.round ? 0.48 : 0.52) * Math.pow(edgeProx, 0.72)) +
            0.04 * (roll - 0.5);
          mark = densityGlyph(density, roll);
          if (nearRim && roll > 0.62) mark = signed > 0 ? ')' : '(';
          if (def.scale === 1 && rho > 0.9 && across < 0.3 && roll > 0.74) glyphTone = accent;
        }

        stampAtlasGlyph(
          ctx,
          atlases[glyphTone],
          mark,
          cx + x,
          cy + y,
          cell * (0.94 + 0.1 * roll),
          cellAlpha
        );
      }
    }
  }

  const coreRadius = radius * (layers === 3 ? 0.23 : layers === 2 ? 0.27 : 0.34);
  const coreLimit = Math.ceil((coreRadius + cell * 0.4) / cell);
  for (let gy = -coreLimit; gy <= coreLimit; gy++) {
    const y = gy * cell;
    for (let gx = -coreLimit; gx <= coreLimit; gx++) {
      const x = gx * cell;
      const r = Math.hypot(x, y);
      if (r > coreRadius * 1.05) continue;
      const rho = r / Math.max(0.001, coreRadius);
      const roll = hash(seed + gx * 5.17 + gy * 7.31 + 33.7);
      if (rho > 0.8 && roll < 0.4) continue;
      const mark = densityGlyph(0.62 + 0.34 * (1 - rho), roll);
      stampAtlasGlyph(
        ctx,
        atlases[accent],
        mark,
        cx + x,
        cy + y,
        cell * (0.92 + 0.12 * roll),
        alpha * (0.86 + 0.14 * roll)
      );
    }
  }

  if (radius >= cell * 4) {
    const stamenCount = Math.max(6, Math.round(petalCount * 1.7));
    for (let i = 0; i < stamenCount; i++) {
      const angle = rotation + (i / stamenCount) * TAU + (hash(seed + i * 3.7) - 0.5) * 0.16;
      const dist = coreRadius * (1.3 + hash(seed + i * 5.1) * 0.46);
      const roll = hash(seed + i * 8.3 + 11.2);
      stampAtlasGlyph(
        ctx,
        atlases[roll > 0.68 ? tone : accent],
        densityGlyph(0.28 + roll * 0.34, roll),
        cx + Math.cos(angle) * dist,
        cy + Math.sin(angle) * dist,
        cell * 0.88,
        alpha * (0.72 + roll * 0.2)
      );
    }
  }

  stampAtlasGlyph(
    ctx,
    atlases[accent],
    centerGlyph,
    cx,
    cy,
    cell * 1.18,
    Math.min(1, alpha + 0.06)
  );
};

const LOADER_TONES: LoaderTone[] = ['stem', 'mint', 'purple', 'rose', 'champagne'];
const ATLAS_GLYPHS = [
  '|',
  ':',
  ';',
  '.',
  "'",
  ',',
  '`',
  '/',
  '\\',
  '-',
  '_',
  '=',
  '+',
  '*',
  '~',
  '^',
  '<',
  '>',
  '(',
  ')',
  '[',
  ']',
  '{',
  '}',
  'o',
  '0',
  '#',
  '@',
  '&',
  '%',
  '$',
  '!',
  '·',
  '•',
  '✿',
  '✽',
  '✦',
  '❀',
  '✾',
  '❁',
  '✺',
  '✹',
  '❋',
];
const SMALL_ATLAS_FONT = 48;
const LOADER_STAGE_COUNT = 12;
const LOADER_GROWTH_SECONDS = 10;
const LOADER_FINAL_HOLD_MS = 1600;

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

const MOTES: LoaderMote[] = Array.from({ length: 34 }, (_, index) => {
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
    ? [25, 14, 7]
    : medium
      ? [36, 21, 9]
      : [50, 29, 12];
  const layerSizes: [number, number, number] = [10 * scale, 14 * scale, 20 * scale];
  const heightRanges: Array<[number, number]> = [
    [0.16, 0.38],
    [0.32, 0.62],
    [0.5, 0.82],
  ];
  const startRanges: Array<[number, number]> = [
    [0.0, 0.12],
    [0.14, 0.28],
    [0.3, 0.42],
  ];
  const spanRanges: Array<[number, number]> = [
    [0.58, 0.7],
    [0.5, 0.64],
    [0.42, 0.58],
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
      const bloomSize = [1.7, 1.96, 2.24][layer] + hash(seed + 13) * 0.32;

      const leafRoll = hash(seed + 14);
      const leafCount =
        layer === 0
          ? leafRoll > 0.38
            ? 2
            : 1
          : layer === 1
            ? leafRoll > 0.25
              ? 3
              : 2
            : leafRoll > 0.2
              ? 4
              : 3;
      let leafSide: -1 | 1 = hash(seed + 15) > 0.5 ? 1 : -1;
      const leaves: LoaderLeaf[] = [];
      for (let j = 0; j < leafCount; j++) {
        const spanT = leafCount === 1 ? 0.5 : 0.18 + (j / (leafCount - 1)) * 0.5;
        const t = clamp01(spanT + (hash(seed + 16 + j) - 0.5) * 0.06);
        leaves.push({ t: Math.max(0.12, Math.min(0.8, t)), side: leafSide });
        leafSide = leafSide === 1 ? -1 : 1;
      }

      let sideBloom: LoaderSideBloom | null = null;
      if (layer > 0 && hash(seed + 24) < (layer === 2 ? 0.68 : 0.44)) {
        const sideSpec =
          BLOOM_SPECS[BLOOM_POOL[Math.floor(hash(seed + 25) * BLOOM_POOL.length)]];
        sideBloom = {
          t: 0.5 + hash(seed + 26) * 0.2,
          side: hash(seed + 27) > 0.5 ? 1 : -1,
          glyph: sideSpec.glyphs[Math.floor(hash(seed + 28) * sideSpec.glyphs.length)],
          tone: sideSpec.tone,
          size:
            layer === 2 ? 0.9 + hash(seed + 29) * 0.16 : 0.74 + hash(seed + 29) * 0.14,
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
        speed: 0.8 + hash(seed + 8) * 0.55,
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

  const bladeCount = compact ? 36 : medium ? 52 : 68;
  const blades: LoaderBlade[] = [];
  for (let i = 0; i < bladeCount; i++) {
    const seed = 7000 + i * 13.7;
    const x = clamp01((i + 0.5 + (hash(seed) - 0.5) * 0.86) / bladeCount);
    const heightPx = height * (0.04 + hash(seed + 1) * 0.08);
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
      speed: 0.85 + hash(seed + 4) * 0.5,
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

const stemGlyphSpacing = (stem: LoaderStem) =>
  Math.max(5.2, Math.min(8.6, stem.glyphSize * 0.56));

interface LeafGeometry {
  baseX: number;
  baseY: number;
  ctrlX: number;
  ctrlY: number;
  tipX: number;
  tipY: number;
  width: number;
  cell: number;
  tone: LoaderTone;
}

const buildLeafGeometry = (
  stem: LoaderStem,
  leaf: LoaderLeaf,
  spacing: number
): LeafGeometry => {
  const variation = hash(stem.glyphSeed + leaf.t * 71.3 + (leaf.side > 0 ? 3.7 : 9.1));
  const length = stem.glyphSize * (2.3 + stem.layer * 0.22) * (0.88 + variation * 0.26);
  const baseX = stem.lean * stem.height * Math.pow(leaf.t, 1.65) + leaf.side * spacing * 0.45;
  const baseY = -stem.height * leaf.t;
  const ctrlX = baseX + leaf.side * length * 0.26;
  const ctrlY = baseY - length * (0.58 + variation * 0.08);
  const tipX = baseX + leaf.side * length * (0.8 + variation * 0.08);
  const tipY = baseY - length * (0.52 - variation * 0.06);
  const cell = spacing * 0.82;
  return {
    baseX,
    baseY,
    ctrlX,
    ctrlY,
    tipX,
    tipY,
    width: Math.max(cell * 1.45, length * 0.17),
    cell,
    tone: stem.tone,
  };
};

const buildStemSprite = (
  stem: LoaderStem,
  atlases: GlyphAtlases,
  dpr: number
): GardenSprite => {
  const spacing = stemGlyphSpacing(stem);
  const height = stem.height;
  const xAt = (t: number) => stem.lean * height * Math.pow(t, 1.65);
  const margin = spacing * 1.25;
  const leafGeoms = stem.leaves.map((leaf) => buildLeafGeometry(stem, leaf, spacing));

  let minX = Math.min(0, stem.lean * height) - margin;
  let maxX = Math.max(0, stem.lean * height) + margin;
  let minY = -height - spacing - 2;
  let maxY = spacing + 2;
  for (const leaf of leafGeoms) {
    minX = Math.min(minX, leaf.baseX - leaf.width, leaf.ctrlX - leaf.width, leaf.tipX - leaf.width);
    maxX = Math.max(maxX, leaf.baseX + leaf.width, leaf.ctrlX + leaf.width, leaf.tipX + leaf.width);
    minY = Math.min(minY, leaf.baseY - leaf.width, leaf.ctrlY - leaf.width, leaf.tipY - leaf.width);
    maxY = Math.max(maxY, leaf.baseY + leaf.width, leaf.ctrlY + leaf.width, leaf.tipY + leaf.width);
  }

  return createSprite(
    {
      minX: Math.floor(minX - 2),
      maxX: Math.ceil(maxX + 2),
      minY: Math.floor(minY - 2),
      maxY: Math.ceil(maxY + 2),
    },
    dpr,
    (ctx) => {
      const segments = Math.max(2, Math.ceil(height / spacing));
      const stemAtlas = atlases[stem.tone];
      const columnOffsets =
        stem.layer === 0
          ? [0]
          : stem.layer === 1
            ? [-spacing * 0.43, spacing * 0.43]
            : [-spacing * 0.52, 0, spacing * 0.52];

      for (let i = 0; i < segments; i++) {
        const t = (i + 0.55) / segments;
        const x = xAt(t);
        const y = -height * t;
        const lean = stem.lean * 1.65 * Math.pow(t, 0.65);
        const riseAlpha = 0.62 + 0.38 * t;

        for (let c = 0; c < columnOffsets.length; c++) {
          const isEdge = columnOffsets.length === 1 || c === 0 || c === columnOffsets.length - 1;
          const roll = hash(stem.glyphSeed + i * 3.71 + c * 11.9 + 0.4);
          let mark: string;
          if (Math.abs(lean) > 0.13 && isEdge && roll > 0.28) {
            mark = slopeGlyph(1, -lean);
          } else if (isEdge) {
            mark = ['|', ':', ';', '|', '.', ':'][Math.floor(roll * 6)];
          } else {
            mark = ['|', '|', ':', '!', ';', ':'][Math.floor(roll * 6)];
          }
          stampAtlasGlyph(
            ctx,
            stemAtlas,
            mark,
            x + columnOffsets[c],
            y,
            spacing * (0.95 + 0.09 * roll),
            riseAlpha * (isEdge ? 0.8 + 0.15 * roll : 0.94 + 0.06 * roll)
          );
        }
      }

      for (let li = 0; li < leafGeoms.length; li++) {
        const leaf = leafGeoms[li];
        const leafAtlas = atlases[leaf.tone];
        const chord = Math.hypot(leaf.tipX - leaf.baseX, leaf.tipY - leaf.baseY);
        const rows = Math.max(3, Math.round(chord / (leaf.cell * 0.84)));
        const rowSeed = stem.glyphSeed + li * 29.3;

        for (let row = 0; row < rows; row++) {
          const u = (row + 0.5) / rows;
          const inv = 1 - u;
          const px = inv * inv * leaf.baseX + 2 * inv * u * leaf.ctrlX + u * u * leaf.tipX;
          const py = inv * inv * leaf.baseY + 2 * inv * u * leaf.ctrlY + u * u * leaf.tipY;
          const dx = 2 * inv * (leaf.ctrlX - leaf.baseX) + 2 * u * (leaf.tipX - leaf.ctrlX);
          const dy = 2 * inv * (leaf.ctrlY - leaf.baseY) + 2 * u * (leaf.tipY - leaf.ctrlY);
          const tangentLength = Math.hypot(dx, dy) || 1;
          const tx = dx / tangentLength;
          const ty = dy / tangentLength;
          const nx = -ty;
          const ny = tx;
          const halfWidth = leaf.width * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.72);
          if (halfWidth < leaf.cell * 0.3) continue;
          const riseAlpha = 0.68 + 0.32 * u;
          const rollBase = hash(rowSeed + row * 7.31);

          for (const sideSign of [-1, 1] as const) {
            const edgeX = px + nx * sideSign * halfWidth * 0.92;
            const edgeY = py + ny * sideSign * halfWidth * 0.92;
            stampAtlasGlyph(
              ctx,
              leafAtlas,
              edgeX >= px ? ')' : '(',
              edgeX,
              edgeY,
              leaf.cell * 0.94,
              riseAlpha * (0.86 + 0.12 * rollBase)
            );
          }

          stampAtlasGlyph(
            ctx,
            leafAtlas,
            slopeGlyph(tx, ty),
            px,
            py,
            leaf.cell * 0.98,
            riseAlpha * 0.95
          );

          const interiorCols = Math.floor((halfWidth - leaf.cell * 0.35) / (leaf.cell * 0.82));
          for (let m = 1; m <= interiorCols; m++) {
            const lateral = m * leaf.cell * 0.82;
            const edgeRatio = lateral / Math.max(0.001, halfWidth);
            if (edgeRatio > 0.94) continue;
            for (const sideSign of [-1, 1] as const) {
              const roll = hash(
                rowSeed + row * 13.7 + m * 4.1 + (sideSign > 0 ? 1.9 : 7.3) + rollBase * 3.1
              );
              const mark = densityGlyph(0.22 + 0.32 * (1 - edgeRatio) + 0.05 * roll, roll);
              stampAtlasGlyph(
                ctx,
                leafAtlas,
                mark,
                px + nx * sideSign * lateral,
                py + ny * sideSign * lateral,
                leaf.cell * 0.88,
                riseAlpha * (0.82 + 0.15 * roll)
              );
            }
          }
        }
      }
    }
  );
};

const SPRAY_FLORETS: Array<[number, number, number]> = [
  [0, -0.92, 0.5],
  [-0.64, -0.5, 0.44],
  [0.65, -0.48, 0.46],
  [-1.02, 0.02, 0.38],
  [1.04, 0.04, 0.4],
  [-0.72, 0.4, 0.34],
  [0.74, 0.4, 0.34],
  [-0.36, -0.14, 0.47],
  [0.38, -0.16, 0.46],
  [0.02, 0.15, 0.52],
];

const paintSprayBloom = (
  ctx: CanvasRenderingContext2D,
  atlases: GlyphAtlases,
  s: number,
  glyph: string,
  tone: LoaderTone,
  accent: LoaderTone,
  seed: number
) => {
  const cell = Math.max(4, s * 0.162);
  const hubX = 0;
  const hubY = s * 0.84;
  const twigSeed = seed + 41.3;

  for (let i = 0; i < SPRAY_FLORETS.length; i++) {
    const [offsetX, offsetY] = SPRAY_FLORETS[i];
    const fx = offsetX * s * 1.05;
    const fy = offsetY * s * 1.05;
    const dx = fx - hubX;
    const dy = fy - hubY;
    const dist = Math.hypot(dx, dy) || 1;
    const steps = Math.max(2, Math.round(dist / (cell * 0.95)));
    const bend = (hash(twigSeed + i * 3.7) - 0.5) * s * 0.18;
    const perpX = -dy / dist;
    const perpY = dx / dist;

    for (let k = 0; k < steps; k++) {
      const t = (k + 0.55) / steps;
      if (t > 0.84) continue;
      const arc = Math.sin(t * Math.PI) * bend;
      const px = hubX + dx * t + perpX * arc;
      const py = hubY + dy * t + perpY * arc;
      const roll = hash(twigSeed + i * 7.13 + k * 2.71);
      let mark = slopeGlyph(dx, dy);
      if (Math.abs(dy) > Math.abs(dx) * 1.5 && roll > 0.55) {
        mark = roll > 0.8 ? ':' : ';';
      }
      stampAtlasGlyph(
        ctx,
        atlases[tone],
        mark,
        px,
        py,
        cell * 0.95,
        0.58 + 0.3 * roll
      );
      if (k % 4 === 2 && roll > 0.38) {
        const side = roll > 0.69 ? 1 : -1;
        stampAtlasGlyph(
          ctx,
          atlases[tone],
          roll > 0.52 ? ',' : "'",
          px + perpX * side * cell * 1.08,
          py + perpY * side * cell * 1.08,
          cell * 0.8,
          0.62
        );
      }
    }
  }

  for (let i = 0; i < SPRAY_FLORETS.length; i++) {
    const [offsetX, offsetY, floretSize] = SPRAY_FLORETS[i];
    const floretRadius = floretSize * s * 1.1;
    const rotation = hash(seed + i * 23.7 + 2.2) * TAU;
    drawRosette(
      ctx,
      atlases,
      offsetX * s * 1.05,
      offsetY * s * 1.05,
      floretRadius,
      Math.max(3.8, cell * 0.92),
      tone,
      accent,
      {
        petalCount: 5 + (i % 2),
        layers: floretRadius >= 0.42 * s ? 2 : 1,
        pointed: i % 3 === 0,
        rotation,
        alpha: 0.96,
        seed: seed + i * 19.3,
        centerGlyph: glyph,
      }
    );
  }
};

const buildBloomSprite = (
  kind: BloomKind,
  glyph: string,
  tone: LoaderTone,
  accent: LoaderTone,
  size: number,
  seed: number,
  atlases: GlyphAtlases,
  dpr: number
): GardenSprite => {
  const s = Math.max(8, size);
  const half = Math.ceil(s * 1.66) + 2;
  const rand = (offset: number) => hash(seed + offset * 13.37);

  return createSprite(
    { minX: -half, maxX: half, minY: -half, maxY: half },
    dpr,
    (ctx) => {
      if (kind === 'spray') {
        paintSprayBloom(ctx, atlases, s, glyph, tone, accent, seed);
        return;
      }
      const star = kind === 'star';
      const petalCount = (star ? 6 : 7) + Math.floor(rand(1) * 3);
      const cell = Math.max(4.3, s * 0.185);
      drawRosette(ctx, atlases, 0, 0, s * (star ? 1.5 : 1.46), cell, tone, accent, {
        petalCount,
        layers: star ? 2 : 3,
        pointed: star,
        rotation: rand(2) * TAU,
        alpha: 0.98,
        seed,
        centerGlyph: glyph,
      });
    }
  );
};

const buildBladeSprite = (
  blade: LoaderBlade,
  atlases: GlyphAtlases,
  dpr: number
): GardenSprite => {
  const cell = Math.max(4.2, Math.min(6.6, blade.glyphSize * 0.62));
  const margin = cell * 1.5;
  const spread = cell * 1.45;
  const seed = blade.phase * 5.7 + blade.x * 91.3 + blade.height * 0.13;
  const xAt = (t: number) => blade.lean * blade.height * Math.pow(t, 1.7);
  const stemCount = 2 + Math.floor(hash(seed + 1.3) * 3);
  const minX = Math.min(-spread - margin, xAt(1) - spread - margin);
  const maxX = Math.max(spread + margin, xAt(1) + spread + margin);

  return createSprite(
    {
      minX: Math.floor(minX - 2),
      maxX: Math.ceil(maxX + 2),
      minY: Math.floor(-blade.height - margin - 2),
      maxY: Math.ceil(margin + 2),
    },
    dpr,
    (ctx) => {
      const atlas = atlases[blade.tone];
      for (let sIdx = 0; sIdx < stemCount; sIdx++) {
        const stemRoll = (offset: number) => hash(seed + sIdx * 11.7 + offset * 3.31);
        const baseOffset = (sIdx - (stemCount - 1) / 2) * spread * (0.7 + 0.5 * stemRoll(1));
        const stemHeight = blade.height * (0.66 + 0.34 * stemRoll(2));
        const stemLean = blade.lean * (0.7 + 0.5 * stemRoll(3)) + (stemRoll(4) - 0.5) * 0.24;
        const steps = Math.max(2, Math.ceil(stemHeight / (cell * 0.95)));
        const tipMark = sIdx % 3 === 0 ? ',' : sIdx % 3 === 1 ? "'" : ';';

        for (let k = 0; k < steps; k++) {
          const t = (k + 0.5) / steps;
          const x = baseOffset + stemLean * stemHeight * Math.pow(t, 1.6);
          const y = -stemHeight * t;
          const lean = stemLean * 1.6 * Math.pow(t, 0.6);
          const roll = hash(seed + sIdx * 17.3 + k * 2.71);
          let mark: string;
          if (k === steps - 1) {
            mark = roll > 0.55 ? tipMark : roll > 0.25 ? '*' : '+';
          } else if (Math.abs(lean) > 0.2 && roll > 0.25) {
            mark = slopeGlyph(1, -lean);
          } else {
            mark = roll < 0.38 ? '|' : roll < 0.6 ? ':' : roll < 0.76 ? ';' : roll < 0.9 ? '.' : '!';
          }
          stampAtlasGlyph(
            ctx,
            atlas,
            mark,
            x,
            y,
            cell * (0.94 + 0.1 * roll),
            (0.58 + 0.42 * t) * (0.8 + 0.2 * roll)
          );

          if (k === steps - 1 && sIdx % 2 === 1) {
            stampAtlasGlyph(ctx, atlas, '·', x - cell * 0.82, y + cell * 0.52, cell * 0.76, 0.7);
            stampAtlasGlyph(ctx, atlas, ':', x + cell * 0.78, y + cell * 0.78, cell * 0.76, 0.68);
          }
        }

        stampAtlasGlyph(
          ctx,
          atlas,
          sIdx % 2 === 0 ? '.' : ',',
          baseOffset - spread * 0.62,
          -cell * 0.15,
          cell * 0.78,
          0.5
        );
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
  locale,
  isDark,
  onRevealComplete,
}) => {
  const copy = UI_COPY[locale].loader;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shownRef = useRef(0);
  const displayPercentRef = useRef(0);
  const [displayPercent, setDisplayPercent] = useState(0);
  const timeRef = useRef(0.6);
  const onRevealCompleteRef = useRef(onRevealComplete);
  const displayedStage = Math.min(
    LOADER_STAGE_COUNT,
    Math.max(1, Math.ceil((displayPercent / 100) * LOADER_STAGE_COUNT))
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
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTES[isDark ? 'dark' : 'light'];
    const atlases = buildGlyphAtlases(palette);
    const stemAlphas = STEM_ALPHAS;
    const bloomAlphas = [0.68, 0.88, 1];
    const bladeAlpha = isDark ? 0.54 : 0.46;

    const drawGlyph = (
      glyph: string,
      x: number,
      y: number,
      cell: number,
      tone: LoaderTone,
      alpha = 1
    ) => {
      stampAtlasGlyph(ctx, atlases[tone], glyph, x, y, cell, alpha);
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
    let buildTimer = 0;
    let buildToken = 0;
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
      if (buildTimer) {
        window.cancelAnimationFrame(buildTimer);
        buildTimer = 0;
      }
      buildToken += 1;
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
        bladeSprites = new Map();
        const token = buildToken;
        type BuildJob =
          | { kind: 'blade'; blade: LoaderBlade }
          | { kind: 'stem'; stem: LoaderStem }
          | { kind: 'bloom'; stem: LoaderStem }
          | { kind: 'sideBloom'; stem: LoaderStem };
        const jobs: BuildJob[] = [];
        for (const blade of garden.blades) jobs.push({ kind: 'blade', blade });
        for (const layerStems of garden.stemsByLayer) {
          for (const stem of layerStems) {
            jobs.push({ kind: 'stem', stem }, { kind: 'bloom', stem });
            if (stem.sideBloom) jobs.push({ kind: 'sideBloom', stem });
          }
        }
        let jobIndex = 0;
        const processBuildQueue = () => {
          if (disposed || token !== buildToken) return;
          const started = performance.now();
          while (jobIndex < jobs.length && performance.now() - started < 3) {
            const job = jobs[jobIndex];
            jobIndex += 1;
            if (job.kind === 'blade') {
              bladeSprites.set(job.blade, buildBladeSprite(job.blade, atlases, dpr));
              continue;
            }
            const stem = job.stem;
            if (job.kind === 'stem') {
              stemSprites.set(stem, buildStemSprite(stem, atlases, dpr));
              continue;
            }
            if (job.kind === 'bloom') {
              bloomSprites.set(
                stem,
                buildBloomSprite(
                  stem.bloomKind,
                  stem.bloomGlyph,
                  stem.bloomTone,
                  stem.bloomAccent,
                  stem.glyphSize * stem.bloomSize,
                  stem.bloomSeed,
                  atlases,
                  dpr
                )
              );
              continue;
            }
            const side = stem.sideBloom;
            if (side) {
              sideBloomSprites.set(
                stem,
                buildBloomSprite(
                  side.kind,
                  side.glyph,
                  side.tone,
                  side.accent,
                  stem.glyphSize * side.size,
                  side.seed,
                  atlases,
                  dpr
                )
              );
            }
          }
          if (jobIndex < jobs.length) {
            buildTimer = window.requestAnimationFrame(processBuildQueue);
            return;
          }
          buildTimer = 0;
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
        };
        buildTimer = window.requestAnimationFrame(processBuildQueue);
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

    const drawScene = (time: number) => {
      if (width <= 0 || height <= 0) return;
      const shown = shownRef.current;
      const motionScale = reducedMotion ? 0.45 : 1;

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
          (Math.sin(time * blade.speed + blade.phase + blade.x * 3.1) * blade.sway +
            Math.sin(time * blade.speed * 0.5 + blade.phase * 1.4) * blade.sway * 0.35) *
          motionScale;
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
            (Math.sin(time * stem.speed + stem.phase + stem.x * 2.6) * stem.sway +
              Math.sin(time * stem.speed * 0.47 + stem.phase * 1.7) * stem.sway * 0.34) *
            motionScale;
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
            const sideProgress = clamp01((local - side.t) / 0.42);
            const grow = smoothstep(0, 1, sideProgress);
            const attachX = pointX(side.t);
            const attachY = pointY(side.t);
            const tipX = attachX + side.side * size * 2.35 * grow;
            const tipY = attachY - size * 1.38 * grow;
            const branchCell = Math.max(5.2, stemGlyphSpacing(stem) * 1.04);
            const branchMark = slopeGlyph(tipX - attachX, tipY - attachY);
            for (let step = 1; step <= 3; step++) {
              const portion = step / 4;
              drawGlyph(
                branchMark,
                attachX + (tipX - attachX) * portion,
                attachY + (tipY - attachY) * portion,
                branchCell,
                stem.tone,
                stemAlpha * grow * (0.56 + step * 0.1)
              );
            }
            const sideAlpha = sideProgress * (0.35 + 0.65 * grow);
            const sideSprite = sideBloomSprites.get(stem);
            if (sideAlpha > 0.01 && sideSprite) {
              const sideScale = 0.2 + 0.8 * grow;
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
            const bloom = smoothstep(0.46, 0.99, local);

            if (bloom < 0.995) {
              const budAlpha = clamp01(local / 0.2) * (1 - bloom);
              if (budAlpha > 0.015) {
                const budCell = Math.max(6, stemGlyphSpacing(stem) * 1.18);
                if (local < 0.32) {
                  drawGlyph(
                    local < 0.22 ? ':' : 'o',
                    topX,
                    topY,
                    budCell,
                    stem.bloomTone,
                    bloomAlpha * 0.72 * budAlpha
                  );
                } else {
                  drawGlyph(
                    '(',
                    topX - budCell * 0.62,
                    topY + budCell * 0.1,
                    budCell,
                    stem.tone,
                    bloomAlpha * 0.8 * budAlpha
                  );
                  drawGlyph(
                    '*',
                    topX,
                    topY,
                    budCell * 1.02,
                    stem.bloomTone,
                    bloomAlpha * 0.92 * budAlpha
                  );
                  drawGlyph(
                    ')',
                    topX + budCell * 0.62,
                    topY + budCell * 0.1,
                    budCell,
                    stem.tone,
                    bloomAlpha * 0.8 * budAlpha
                  );
                }
              }
            }

            if (bloom > 0.01) {
              const bloomSprite = bloomSprites.get(stem);
              if (bloomSprite) {
                const bloomScale = 0.18 + 0.82 * bloom;
                ctx.globalAlpha = Math.min(1, bloomAlpha * (0.25 + 0.75 * bloom) * 1.05);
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
      const moteSize = 8.5 * Math.max(0.85, Math.min(1.2, width / 1500));
      for (const mote of MOTES) {
        const yRaw = (mote.y - time * mote.rise) % 1;
        const y = (yRaw < 0 ? yRaw + 1 : yRaw) * height;
        const xRaw = mote.x + Math.sin(time * mote.wobble + mote.phase) * 0.018;
        const x = (((xRaw % 1) + 1) % 1) * width;
        drawGlyph(
          mote.glyph,
          x,
          y,
          moteSize,
          mote.tone,
          mote.alpha * (0.72 + 0.28 * Math.sin(time * 0.8 + mote.phase))
        );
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
      drawScene(timeRef.current);
    });

    resize();
    observer.observe(root);
    drawScene(timeRef.current);

    let holdMs = 0;
    let completed = false;
    const tick = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(tick);
      const rawDt = Math.max(0, (now - lastTs) / 1000);
      const dt = Math.min(0.05, rawDt);
      const activeDt = Math.min(0.25, rawDt);
      lastTs = now;
      if (document.hidden) return;

      timeRef.current += dt * (reducedMotion ? 0.45 : 1);
      if (shownRef.current < 1) {
        shownRef.current = Math.min(1, shownRef.current + activeDt / LOADER_GROWTH_SECONDS);
      }
      const shown = shownRef.current;
      applyProgress(shown);
      drawScene(timeRef.current);

      if (shown >= 1) {
        holdMs += activeDt * 1000;
        if (!completed && holdMs >= LOADER_FINAL_HOLD_MS) {
          completed = true;
          onRevealCompleteRef.current?.();
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      buildToken += 1;
      if (buildTimer) window.cancelAnimationFrame(buildTimer);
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
            {displayedStage}/{LOADER_STAGE_COUNT}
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
            ASCII · {String(displayedStage).padStart(2, '0')}/{String(LOADER_STAGE_COUNT).padStart(2, '0')}
          </span>
        </div>
      </div>
    </div>
  );
};
