import { AsciiRipple } from './asciiField';

// 4x4 Ordered Bayer Dithering Matrix (normalized thresholds 0..15 / 16)
export const BAYER_4X4: readonly (readonly number[])[] = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

const KINETIC_GLYPHS = ' .,:;+*#%@░▒▓';

export interface KineticDitherSample {
  intensity: number; // raw continuous luminance 0..1
  dithered: boolean; // true if passes Bayer threshold
  accent: number; // vermilion highlight 0..1
  glyph: string;
}

/**
 * Evaluates a real-time morphing 3D orbital metaball + interference wave field,
 * then applies 4x4 Ordered Bayer Dithering and maps to crisp tactile ASCII characters.
 */
export function sampleKineticDitherField(params: {
  col: number;
  row: number;
  cols: number;
  rows: number;
  time: number;
  scrollProgress: number; // 0..1
  pointerX: number; // 0..1 or -1
  pointerY: number; // 0..1 or -1
  ripples: AsciiRipple[];
}): KineticDitherSample {
  const {
    col,
    row,
    cols,
    rows,
    time,
    scrollProgress,
    pointerX,
    pointerY,
    ripples,
  } = params;

  const nx = cols > 1 ? col / (cols - 1) : 0.5;
  const ny = rows > 1 ? row / (rows - 1) : 0.5;
  const aspect = cols / Math.max(rows * 1.45, 1);

  const px = (nx - 0.5) * aspect;
  const py = ny - 0.5;

  // Orbiting 3D-projected metaball attractors that continuously morph with time & scroll
  const phase = time * 0.75 + scrollProgress * 4.2;
  const c1x = Math.cos(phase * 0.8) * 0.34 * aspect + 0.14 * aspect;
  const c1y = Math.sin(phase * 1.05) * 0.24;

  const c2x = Math.sin(phase * 0.65 + 2.1) * 0.38 * aspect - 0.08 * aspect;
  const c2y = Math.cos(phase * 0.9 + 1.4) * 0.26;

  const c3x = Math.cos(phase * 1.2 + 4.0) * 0.24 * aspect + 0.2 * aspect;
  const c3y = Math.sin(phase * 0.7 + 3.1) * 0.22 - 0.06;

  const d1 = Math.hypot(px - c1x, py - c1y);
  const d2 = Math.hypot(px - c2x, py - c2y);
  const d3 = Math.hypot(px - c3x, py - c3y);

  // Smooth inverse-square metaball potential + rotating torus contour rings
  const meta =
    0.045 / (d1 * d1 + 0.032) +
    0.04 / (d2 * d2 + 0.036) +
    0.032 / (d3 * d3 + 0.04);

  const ringWave =
    0.5 +
    0.5 *
      Math.cos(
        Math.hypot(px - 0.18 * aspect, py) * 14.0 -
          time * 2.1 +
          Math.sin(Math.atan2(py, px - 0.18 * aspect) * 3.0 + time) * 0.8
      );

  // Subtle horizontal retro contour lines scrolling with page
  const scanDrift =
    0.5 + 0.5 * Math.sin(ny * 18.0 - time * 1.6 + Math.sin(nx * 6.0 + time * 0.5));

  let field = Math.min(1, meta * 0.36 + ringWave * 0.24 + scanDrift * 0.14);
  let accent = 0;

  // High-curvature crest edges glow vermilion
  if (field > 0.68 && field < 0.84) {
    accent = (field - 0.68) * 3.5;
  }

  // Interactive pointer magnetic distortion & gravitational well
  if (pointerX >= 0 && pointerY >= 0) {
    const dx = (nx - pointerX) * aspect;
    const dy = ny - pointerY;
    const pDist = Math.hypot(dx, dy);
    if (pDist < 0.3) {
      const influence = 1 - pDist / 0.3;
      const lensWave = Math.cos(pDist * 30 - time * 5.2);
      field = Math.min(1, Math.max(0, field + influence * 0.45 * (0.4 + 0.6 * lensWave)));
      accent = Math.max(accent, influence * 0.95);
    }
  }

  // Expanding tactile dither shockwaves on click
  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i];
    const rDist = Math.hypot((nx - r.x) * aspect, ny - r.y);
    const ringRadius = r.age * 0.58;
    const delta = Math.abs(rDist - ringRadius);
    if (delta < 0.08 && r.age < 1.8) {
      const fade = (1 - r.age / 1.8) * (1 - delta / 0.08);
      field = Math.min(1, field + fade * 0.65);
      accent = Math.max(accent, fade);
    }
  }

  const threshold = BAYER_4X4[row & 3][col & 3];
  const dithered = field > threshold * 0.92 + 0.06;

  // Pick expressive glyph blending ASCII structure + retro dither blocks
  const clamped = Math.max(0, Math.min(1, field));
  const glyphIdx = Math.min(
    KINETIC_GLYPHS.length - 1,
    Math.floor(clamped * (KINETIC_GLYPHS.length - 0.001))
  );

  return {
    intensity: clamped,
    dithered,
    accent: Math.max(0, Math.min(1, accent)),
    glyph: dithered ? KINETIC_GLYPHS[glyphIdx] : ' ',
  };
}

/**
 * Computes Ordered Bayer 4x4 halftone pixel output + ASCII character index for photographic imagery.
 */
export function ditherLuminanceAt(
  luminance: number,
  px: number,
  py: number,
  sweepProgress = 0
): {
  on: boolean;
  isAccent: boolean;
  glyph: string;
} {
  const threshold = BAYER_4X4[py & 3][px & 3];
  const boost = sweepProgress * 0.16;
  const adjusted = Math.max(0, Math.min(1, luminance + boost));
  const on = adjusted > threshold;
  const isAccent = adjusted > 0.72 && (px + py) % 5 === 0;

  const idx = Math.min(
    KINETIC_GLYPHS.length - 1,
    Math.floor(adjusted * (KINETIC_GLYPHS.length - 0.001))
  );

  return {
    on,
    isAccent,
    glyph: KINETIC_GLYPHS[idx],
  };
}
