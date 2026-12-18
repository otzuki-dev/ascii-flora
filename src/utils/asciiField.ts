export type AsciiFieldMode = 'wave' | 'topology' | 'attractor' | 'tunnel';
export type AsciiCharset = 'classic' | 'binary' | 'blocks';

export interface AsciiRipple {
  x: number;
  y: number;
  age: number;
}

export interface AsciiSampleParams {
  col: number;
  row: number;
  cols: number;
  rows: number;
  time: number;
  mode: AsciiFieldMode;
  charset?: AsciiCharset;
  pointerX: number; // normalized 0..1, or -1 if inactive
  pointerY: number; // normalized 0..1, or -1 if inactive
  ripples: AsciiRipple[];
}

export interface HalftoneSample {
  density: number; // 0..1 stipple visibility
  hueMix: number; // 0..1 indigo -> violet blend
  accent: number; // 0..1 pointer/ripple highlight
  glyph: string;
}

export const ASCII_RAMPS: Record<AsciiCharset, string> = {
  classic: ' .,:;+*?%S#@',
  binary: ' ..0101101#',
  blocks: ' ░▒▓█',
};

export const ASCII_RAMP = ASCII_RAMPS.classic;

const HALFTONE_RAMP = ' ·.:+*×%#';

/**
 * Computes normalized field intensity [0..1], accent proximity [0..1], and ramp glyph.
 */
export function sampleAsciiCell(params: AsciiSampleParams): {
  intensity: number;
  accent: number;
  glyph: string;
} {
  const {
    col,
    row,
    cols,
    rows,
    time,
    mode,
    charset = 'classic',
    pointerX,
    pointerY,
    ripples,
  } = params;

  const nx = cols > 1 ? col / (cols - 1) : 0.5;
  const ny = rows > 1 ? row / (rows - 1) : 0.5;

  const cx = (nx - 0.5) * 2;
  const cy = (ny - 0.5) * 2 * (rows / Math.max(cols * 0.55, 1));

  let value = 0;
  let accent = 0;

  if (mode === 'wave') {
    const w1 = Math.sin(nx * 9.0 + time * 1.15) * Math.cos(ny * 7.0 - time * 0.85);
    const w2 = Math.sin((nx + ny) * 11.0 - time * 1.4) * 0.45;
    const distCenter = Math.hypot(cx, cy);
    const radial = Math.cos(distCenter * 8.5 - time * 1.8) * 0.5;
    value = 0.5 + (w1 + w2 + radial) * 0.28;
    if (value > 0.78) {
      accent = (value - 0.78) * 2.2;
    }
  } else if (mode === 'topology') {
    const elevation =
      Math.sin(nx * 6.5 + Math.cos(ny * 4.0 + time * 0.45)) * 0.55 +
      Math.cos(ny * 7.5 - Math.sin(nx * 5.0 - time * 0.35)) * 0.45;
    const bands = Math.abs((((elevation * 4.5 + time * 0.2) % 1) + 1) % 1 - 0.5) * 2;
    value = bands > 0.72 ? (bands - 0.72) / 0.28 : elevation * 0.25 + 0.22;
    if (bands > 0.88) {
      accent = (bands - 0.88) * 4.5;
    }
  } else if (mode === 'attractor') {
    const angle = Math.atan2(cy, cx);
    const radius = Math.hypot(cx, cy);
    const spiral = Math.sin(angle * 4.0 + radius * 12.0 - time * 2.1);
    const shell = Math.exp(-Math.pow(radius - 0.58, 2) * 7.5);
    value = 0.22 + (spiral * 0.5 + 0.5) * 0.48 + shell * 0.42;
    accent = shell * 0.65;
  } else {
    const steerX = pointerX >= 0 ? (pointerX - 0.5) * 0.45 : Math.sin(time * 0.4) * 0.14;
    const steerY = pointerY >= 0 ? (pointerY - 0.5) * 0.35 : Math.cos(time * 0.3) * 0.1;
    const tx = cx - steerX;
    const ty = cy - steerY;
    const radius = Math.max(0.08, Math.hypot(tx, ty));
    const depth = 1.15 / radius;
    const angle = Math.atan2(ty, tx);
    const ring = Math.sin(depth * 3.2 - time * 2.8);
    const spokes = Math.cos(angle * 8.0 + depth * 0.6 + time * 0.5);
    const fadeCenter = Math.min(1, radius * 2.4);
    value = (0.35 + ring * 0.32 + spokes * 0.25) * fadeCenter;
    if (ring > 0.65 && radius > 0.18) {
      accent = (ring - 0.65) * 2.1;
    }
  }

  if (pointerX >= 0 && pointerY >= 0) {
    const dx = nx - pointerX;
    const dy = (ny - pointerY) * 0.85;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.28) {
      const influence = 1 - dist / 0.28;
      value += influence * 0.42 * Math.cos(dist * 28 - time * 4);
      accent = Math.max(accent, influence * 0.95);
    }
  }

  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i];
    const dist = Math.hypot(nx - r.x, (ny - r.y) * 0.85);
    const ringRadius = r.age * 0.55;
    const ringDelta = Math.abs(dist - ringRadius);
    if (ringDelta < 0.08 && r.age < 1.8) {
      const fade = (1 - r.age / 1.8) * (1 - ringDelta / 0.08);
      value += fade * 0.58;
      accent = Math.max(accent, fade);
    }
  }

  const ramp = ASCII_RAMPS[charset] ?? ASCII_RAMPS.classic;
  const clamped = Math.max(0, Math.min(1, value));
  const charIndex = Math.min(
    ramp.length - 1,
    Math.floor(clamped * (ramp.length - 0.001))
  );

  return {
    intensity: clamped,
    accent: Math.max(0, Math.min(1, accent)),
    glyph: ramp[charIndex],
  };
}

/**
 * Swaying botanical & architectural halftone ASCII field for full-bleed ambient backgrounds.
 * Evaluates a cluster of swaying geometric blooms & wave currents rendered via delicate stipple glyphs.
 */
export function sampleBotanicalHalftoneField(params: {
  nx: number;
  ny: number;
  aspect: number;
  time: number;
  pointerX: number;
  pointerY: number;
  ripples: AsciiRipple[];
  variant?: 'hero' | 'edge' | 'portal';
  seed?: number;
}): HalftoneSample {
  const {
    nx,
    ny,
    aspect,
    time,
    pointerX,
    pointerY,
    ripples,
    variant = 'hero',
    seed = 17,
  } = params;

  const blooms =
    variant === 'edge'
      ? [
          { bx: 0.1, by: 0.44, r: 0.25, petals: 12, speed: 0.65, phase: 0.4 },
          { bx: 0.04, by: 0.72, r: 0.2, petals: 9, speed: 0.8, phase: 1.9 },
        ]
      : variant === 'portal'
      ? [
          { bx: 0.28, by: 0.52, r: 0.34, petals: 12 + (seed % 5), speed: 0.6, phase: seed * 0.2 },
          { bx: 0.64, by: 0.46, r: 0.38, petals: 14 + (seed % 4), speed: 0.52, phase: seed * 0.35 + 1.4 },
          { bx: 0.86, by: 0.68, r: 0.26, petals: 10 + (seed % 6), speed: 0.7, phase: seed * 0.15 + 2.8 },
        ]
      : [
          { bx: 0.12, by: 0.78, r: 0.25, petals: 14, speed: 0.7, phase: 0.0 },
          { bx: 0.34, by: 0.7, r: 0.29, petals: 16, speed: 0.55, phase: 1.4 },
          { bx: 0.57, by: 0.79, r: 0.24, petals: 12, speed: 0.68, phase: 2.6 },
          { bx: 0.77, by: 0.58, r: 0.34, petals: 18, speed: 0.5, phase: 3.8 },
          { bx: 0.92, by: 0.75, r: 0.23, petals: 13, speed: 0.75, phase: 5.1 },
          { bx: 0.71, by: 0.24, r: 0.19, petals: 11, speed: 0.62, phase: 2.1 },
        ];

  let field = 0;
  const swayOffset = Math.sin(time * 0.7 + ny * 3.5) * 0.02 * (1 - ny * 0.35);

  for (let i = 0; i < blooms.length; i++) {
    const b = blooms[i];
    const centerSwayX = b.bx + Math.sin(time * b.speed + b.phase) * 0.024;
    const centerSwayY = b.by + Math.cos(time * b.speed * 0.8 + b.phase) * 0.014;

    const dx = (nx + swayOffset - centerSwayX) * aspect;
    const dy = ny - centerSwayY;
    const dist = Math.hypot(dx, dy);

    if (dist < b.r * 1.48) {
      const angle = Math.atan2(dy, dx) + Math.sin(time * 0.45 + b.phase) * 0.22;
      const petalMask =
        0.58 + 0.42 * Math.cos(angle * b.petals + Math.sin(dist * 18 - time * 1.1) * 0.6);
      const radialFalloff = Math.max(0, 1 - dist / (b.r * (0.74 + 0.42 * petalMask)));
      const coreRing = Math.exp(-Math.pow(dist - b.r * 0.2, 2) * 180);
      const petalDensity = Math.pow(radialFalloff, 0.72) * (0.58 + 0.42 * petalMask) + coreRing * 0.5;
      field = Math.max(field, Math.min(1, petalDensity));
    }

    // Slender stem & leaf curve below each bloom
    if (ny > centerSwayY && variant === 'hero') {
      const stemCurve =
        centerSwayX + Math.sin((ny - centerSwayY) * 7.5 + b.phase + time * 0.6) * 0.026;
      const stemDist = Math.abs(nx - stemCurve) * aspect;
      if (stemDist < 0.015) {
        field = Math.max(field, (1 - stemDist / 0.015) * 0.72);
      }
    }
  }

  // Subtle ambient flowing dot wave across lower horizon / portal wavefield
  const waveBand =
    variant === 'hero'
      ? Math.max(0, (ny - 0.5) * 1.65) *
        (0.32 + 0.24 * Math.sin(nx * 14 + time * 0.9) * Math.cos(ny * 10 - time * 0.65))
      : variant === 'portal'
      ? 0.26 + 0.22 * Math.sin(nx * 12 + time * 1.1 + seed) * Math.cos(ny * 8 - time * 0.8)
      : 0;
  field = Math.max(field, Math.min(0.7, waveBand));

  // Magnetic cursor lens & ripple bloom
  let accent = 0;
  if (pointerX >= 0 && pointerY >= 0) {
    const pdx = (nx - pointerX) * aspect;
    const pdy = ny - pointerY;
    const pDist = Math.hypot(pdx, pdy);
    if (pDist < 0.26) {
      const inf = 1 - pDist / 0.26;
      const ring = 0.5 + 0.5 * Math.cos(pDist * 34 - time * 4.5);
      field = Math.min(1, Math.max(field, inf * 0.52 * ring) + inf * 0.28);
      accent = Math.max(accent, inf);
    }
  }

  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i];
    const rDist = Math.hypot((nx - r.x) * aspect, ny - r.y);
    const radius = r.age * 0.52;
    const delta = Math.abs(rDist - radius);
    if (delta < 0.075 && r.age < 1.8) {
      const fade = (1 - r.age / 1.8) * (1 - delta / 0.075);
      field = Math.min(1, field + fade * 0.55);
      accent = Math.max(accent, fade);
    }
  }

  const density = Math.max(0, Math.min(1, field));
  const glyphIdx = Math.min(
    HALFTONE_RAMP.length - 1,
    Math.floor(density * (HALFTONE_RAMP.length - 0.001))
  );
  const hueMix = (Math.sin(time * 0.35 + nx * 2.2) + 1) * 0.5;

  return {
    density,
    hueMix,
    accent: Math.max(0, Math.min(1, accent)),
    glyph: HALFTONE_RAMP[glyphIdx],
  };
}

/**
 * Generates deterministic ASCII wireframe blueprint lines for a project inside its Portal.
 */
export function buildProjectAsciiBlueprint(
  seed: number,
  width = 48,
  height = 16,
  phase = 0,
  charset: AsciiCharset = 'classic'
): string[] {
  const lines: string[] = [];
  const palette =
    charset === 'blocks'
      ? ' ░▒▓█'
      : charset === 'binary'
      ? ' .0101#'
      : ' .·:+*×%#';

  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      if (y === 0 || y === height - 1) {
        row += x === 0 || x === width - 1 ? '+' : '-';
        continue;
      }
      if (x === 0 || x === width - 1) {
        row += '|';
        continue;
      }

      const nx = x / width;
      const ny = y / height;
      const pattern =
        Math.sin(nx * (6 + (seed % 5)) + phase + seed * 0.7) *
          Math.cos(ny * (4 + (seed % 4)) - phase * 0.6) +
        Math.sin((nx - ny) * 9 + seed);

      const normalized = Math.max(0, Math.min(1, (pattern + 2) / 4));
      const idx = Math.floor(normalized * (palette.length - 0.01));
      row += palette[idx];
    }
    lines.push(row);
  }

  return lines;
}
