export type DitherAlgorithm = 'atkinson' | 'floyd-steinberg' | 'bayer8' | 'blue-noise' | 'ascii';

/**
 * 8x8 Ordered Bayer Matrix (64 unique normalized thresholds) for velvet tonal dithering.
 */
export const BAYER_8X8: readonly (readonly number[])[] = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => v / 64));

const ASCII_TONAL_RAMP = '  ..,:;i1tfLCG08#@';
const FLORAL_ASCII_RAMP = '  .,:;+o*O0#@✿';

export interface AsciiPhotoCell {
  glyph: string;
  lum: number;
  edge: number;
  isAccent: boolean;
}

export type MeadowPixelKind = 'sky' | 'cloud' | 'foliage' | 'purple-flower' | 'rose-flower' | 'daisy';

export interface MeadowPixelSample {
  kind: MeadowPixelKind;
  lum: number;
  petal: number;
}

/**
 * Pure pixel classifier tailored for wildflower & poppy meadow photographs under open sky.
 * Separates upper airy sky/clouds from crisp silhouette stems, green grass, and colorful blossoms.
 */
export function classifyMeadowPixel(
  r: number,
  g: number,
  b: number,
  ny: number,
  silhouette = false
): MeadowPixelSample {
  const rawLum = 0.299 * r + 0.587 * g + 0.114 * b;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;

  if (silhouette) {
    const inv = Math.max(0, 1 - rawLum * 1.12);
    return {
      kind: rawLum > 0.72 ? 'sky' : 'foliage',
      lum: normalizePhotoLuminance(inv, 1.35, 0.02),
      petal: rawLum < 0.35 ? 0.55 : 0,
    };
  }

  // Vivid red / coral poppy blossoms (including sunlit & mid-distance meadow poppies)
  const redPoppyScore = Math.max(0, (r - Math.max(g, b * 0.92)) * 2.1);
  // Lavender / violet wildflowers (catch even subtly desaturated purple spikes amidst grass)
  const violetFlowerScore = Math.max(
    0,
    ((b * 1.08 + r * 0.55) * 0.56 - g * 0.92) * 2.4
  );
  // Crisp white daisies inside meadow (strictly below horizon line)
  const daisyScore =
    ny > 0.56 && rawLum > 0.67 && chroma < 0.2 ? (rawLum - 0.64) * 2.4 : 0;

  if (redPoppyScore > 0.13 && r > 0.30 && ny > 0.28) {
    return {
      kind: 'rose-flower',
      lum: Math.min(0.99, 0.78 + redPoppyScore * 0.22),
      petal: Math.min(1, 0.72 + redPoppyScore * 0.32),
    };
  }

  if (violetFlowerScore > 0.08 && b > 0.22 && ny > 0.34) {
    return {
      kind: 'purple-flower',
      lum: Math.min(0.96, 0.72 + violetFlowerScore * 0.26),
      petal: Math.min(1, 0.68 + violetFlowerScore * 0.36),
    };
  }

  if (daisyScore > 0.14) {
    return {
      kind: 'daisy',
      lum: Math.min(0.95, 0.76 + daisyScore * 0.2),
      petal: Math.min(1, 0.66 + daisyScore * 0.34),
    };
  }

  // Open sky vs softly contoured cumulus clouds above horizon (ny < 0.53)
  const isNeutralSky =
    ny < 0.53 &&
    rawLum > 0.6 &&
    chroma < 0.16 &&
    b >= r - 0.05 &&
    r - g < 0.08;
  if (isNeutralSky || (rawLum > 0.74 && ny < 0.49 && chroma < 0.14)) {
    const cloudDepth = Math.max(0, (rawLum - 0.90) / 0.10);
    const isCloud = cloudDepth > 0.12 && chroma < 0.08;
    return {
      kind: isCloud ? 'cloud' : 'sky',
      lum: isCloud ? 0.08 + cloudDepth * 0.14 : 0.02,
      petal: 0,
    };
  }

  // Slender stems rising into sky + crisp sparse meadow grass (kept under 0.46 so flowers pop cleanly)
  const isUpperStem = ny < 0.56 && rawLum < 0.62;
  const foliageLum = isUpperStem
    ? Math.max(0.36, Math.min(0.64, 0.7 - rawLum * 0.52))
    : Math.max(0.14, Math.min(0.44, 0.16 + (1 - rawLum) * 0.3));

  return {
    kind: 'foliage',
    lum: foliageLum,
    petal: 0,
  };
}

/**
 * Pure pixel classifier for sunlit/white-ground upward-growing botanical cosmos plates
 * (such as pale lavender/lilac ink & stipple wildflowers rising from the bottom margin).
 * Strips pure white sky cleanly to zero, suppresses neutral border/cursor specks, and
 * splits soft stippled petals, floral stamen rings, and upright stems/leaves.
 */
export function classifyUpwardFloralSilhouette(
  r: number,
  g: number,
  b: number,
  ny: number
): MeadowPixelSample {
  const rawLum = 0.299 * r + 0.587 * g + 0.114 * b;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const chroma = maxC - minC;

  // Crisp negative-space sky & open background between flower stems
  if (rawLum > 0.962) {
    return {
      kind: 'sky',
      lum: 0,
      petal: 0,
    };
  }

  // Suppress stray pure-black neutral specks (e.g., cursor artifact) while preserving lavender blooms
  if (rawLum < 0.3 && chroma < 0.08) {
    return {
      kind: 'sky',
      lum: 0,
      petal: 0,
    };
  }

  const inkDensity = Math.max(0, Math.min(1, (0.965 - rawLum) * 2.25));
  const violetBias = b - g * 0.88 + (r - g) * 0.35;

  // Delicate stippled upper flower petals (lighter translucent ink + violet tint)
  if (rawLum >= 0.72 && violetBias > 0.025) {
    return {
      kind: 'purple-flower',
      lum: Math.min(0.86, 0.22 + inkDensity * 0.92),
      petal: Math.min(0.92, 0.48 + inkDensity * 0.72),
    };
  }

  // Lower meadow grasses & slender structural stems tend to cluster densely near base or form dark strokes
  if (ny > 0.72 && rawLum < 0.68 && chroma < 0.26) {
    return {
      kind: 'foliage',
      lum: Math.min(0.95, 0.35 + inkDensity * 0.65),
      petal: 0.15,
    };
  }

  // Dense flower heads, inner stamen crowns & overlapping petals
  if (inkDensity > 0.56) {
    return {
      kind: rawLum < 0.61 ? 'rose-flower' : 'purple-flower',
      lum: Math.min(0.99, 0.58 + inkDensity * 0.42),
      petal: Math.min(1, 0.68 + inkDensity * 0.32),
    };
  }

  return {
    kind: violetBias > 0.015 ? 'purple-flower' : 'foliage',
    lum: Math.min(0.92, 0.25 + inkDensity * 0.78),
    petal: violetBias > 0.015 ? Math.min(0.85, 0.42 + inkDensity * 0.5) : 0.18,
  };
}

/**
 * Normalizes and stretches contrast of raw grayscale pixel luminance [0..1].
 */
export function normalizePhotoLuminance(
  rawLum: number,
  contrast = 1.28,
  bias = 0
): number {
  const centered = (rawLum - 0.5) * contrast + 0.5 + bias;
  return Math.max(0, Math.min(1, centered));
}

/**
 * Computes soft Interleaved Gradient Blue-Noise threshold [0..1] at pixel (x, y)
 * yielding velvety, clump-free, horizontal-stripe-free organic stipple transitions.
 */
export function sampleBlueNoiseThreshold(x: number, y: number): number {
  const n = 0.06711056 * x + 0.00583715 * y;
  const frac = n - Math.floor(n);
  const val = 52.9829189 * frac;
  return val - Math.floor(val);
}

/**
 * Runs genuine isotropic Blue-Noise threshold dithering across a grayscale buffer.
 */
export function applyBlueNoiseDither(
  lums: Float32Array,
  width: number,
  height: number
): Uint8Array {
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      out[idx] = lums[idx] > sampleBlueNoiseThreshold(x, y) ? 1 : 0;
    }
  }
  return out;
}

/**
 * Runs genuine Bill Atkinson (1984) 6/8 error-diffusion dithering with serpentine row scanning.
 */
export function applyAtkinsonDither(
  lums: Float32Array,
  width: number,
  height: number
): Uint8Array {
  const buf = new Float32Array(lums);
  const out = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    const reverse = (y & 1) === 1;
    const xStart = reverse ? width - 1 : 0;
    const xEnd = reverse ? -1 : width;
    const step = reverse ? -1 : 1;

    for (let x = xStart; x !== xEnd; x += step) {
      const idx = y * width + x;
      const oldPixel = buf[idx];
      const newPixel = oldPixel >= 0.5 ? 1 : 0;
      out[idx] = newPixel;
      const err = (oldPixel - newPixel) / 8;

      const xNext1 = x + step;
      const xNext2 = x + step * 2;
      if (xNext1 >= 0 && xNext1 < width) buf[y * width + xNext1] += err;
      if (xNext2 >= 0 && xNext2 < width) buf[y * width + xNext2] += err;

      if (y + 1 < height) {
        const nextRow = (y + 1) * width;
        if (x - step >= 0 && x - step < width) buf[nextRow + (x - step)] += err;
        buf[nextRow + x] += err;
        if (xNext1 >= 0 && xNext1 < width) buf[nextRow + xNext1] += err;
      }
      if (y + 2 < height) {
        buf[(y + 2) * width + x] += err;
      }
    }
  }

  return out;
}

/**
 * Runs serpentine Floyd-Steinberg error-diffusion dithering on a grayscale buffer.
 */
export function applyFloydSteinbergDither(
  lums: Float32Array,
  width: number,
  height: number
): Uint8Array {
  const buf = new Float32Array(lums);
  const out = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    const reverse = (y & 1) === 1;
    const xStart = reverse ? width - 1 : 0;
    const xEnd = reverse ? -1 : width;
    const step = reverse ? -1 : 1;

    for (let x = xStart; x !== xEnd; x += step) {
      const idx = y * width + x;
      const oldPixel = buf[idx];
      const newPixel = oldPixel >= 0.5 ? 1 : 0;
      out[idx] = newPixel;
      const err = oldPixel - newPixel;

      const xForward = x + step;
      const xBackward = x - step;
      if (xForward >= 0 && xForward < width) {
        buf[y * width + xForward] += err * (7 / 16);
      }
      if (y + 1 < height) {
        const nextRow = (y + 1) * width;
        if (xBackward >= 0 && xBackward < width) {
          buf[nextRow + xBackward] += err * (3 / 16);
        }
        buf[nextRow + x] += err * (5 / 16);
        if (xForward >= 0 && xForward < width) {
          buf[nextRow + xForward] += err * (1 / 16);
        }
      }
    }
  }

  return out;
}

/**
 * Runs 8x8 Ordered Bayer Matrix thresholding across a grayscale buffer.
 */
export function applyBayer8Dither(
  lums: Float32Array,
  width: number,
  height: number
): Uint8Array {
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = BAYER_8X8[y & 7];
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      out[idx] = lums[idx] > row[x & 7] ? 1 : 0;
    }
  }
  return out;
}

/**
 * Computes directional Sobel-edge + tonal photo-to-ASCII cell from a luminance grid.
 */
export function samplePhotoAsciiCell(params: {
  grid: Float32Array;
  width: number;
  height: number;
  x: number;
  y: number;
  time: number;
  invert?: boolean;
  edgeSensitivity?: number;
  floralMode?: boolean;
}): AsciiPhotoCell {
  const {
    grid,
    width,
    height,
    x,
    y,
    time,
    invert = false,
    edgeSensitivity = 0.28,
    floralMode = false,
  } = params;

  const cx = Math.max(0, Math.min(width - 1, x));
  const cy = Math.max(0, Math.min(height - 1, y));

  const lumRaw = grid[cy * width + cx];
  const lumLeft = grid[cy * width + Math.max(0, cx - 1)];
  const lumRight = grid[cy * width + Math.min(width - 1, cx + 1)];
  const lumUp = grid[Math.max(0, cy - 1) * width + cx];
  const lumDown = grid[Math.min(height - 1, cy + 1) * width + cx];

  const gx = lumRight - lumLeft;
  const gy = lumDown - lumUp;
  const edge = Math.min(1, Math.hypot(gx, gy) * 1.8);

  const breath =
    0.03 * Math.sin(cx * 0.14 - time * 1.5 + Math.cos(cy * 0.14 + time * 1.0));
  const baseLum = invert ? 1 - lumRaw : lumRaw;
  // Preserve clear airy negative space in sky (very low luminance without breath clutter)
  const adjustedLum =
    baseLum < 0.08
      ? baseLum
      : Math.max(0, Math.min(1, baseLum + breath));

  // When floralMode is active and luminance is very bright (actual flower petal), keep petal glyph clear
  if (edge > edgeSensitivity && adjustedLum > 0.14 && !(floralMode && adjustedLum > 0.72)) {
    const angle = Math.atan2(gy, gx);
    const absAngle = Math.abs(angle);
    let edgeGlyph = '|';
    if (absAngle < Math.PI * 0.16 || absAngle > Math.PI * 0.84) {
      edgeGlyph = '|';
    } else if (absAngle > Math.PI * 0.34 && absAngle < Math.PI * 0.66) {
      edgeGlyph = '-';
    } else if ((gx > 0 && gy > 0) || (gx < 0 && gy < 0)) {
      edgeGlyph = '\\';
    } else {
      edgeGlyph = '/';
    }

    const pulseEdge =
      Math.sin(cx * 0.2 + cy * 0.25 - time * 2.1) > 0.62 && edge > 0.4;
    return {
      glyph: edgeGlyph,
      lum: adjustedLum,
      edge,
      isAccent: pulseEdge,
    };
  }

  const ramp = floralMode ? FLORAL_ASCII_RAMP : ASCII_TONAL_RAMP;
  const rampIndex = Math.min(
    ramp.length - 1,
    Math.floor(adjustedLum * (ramp.length - 0.001))
  );

  return {
    glyph: ramp[rampIndex],
    lum: adjustedLum,
    edge,
    isAccent: floralMode && adjustedLum > 0.72,
  };
}

/**
 * Generates multi-line formatted ASCII art text from a normalized source luminance grid.
 */
export function renderAsciiTextFromGrid(params: {
  grid: Float32Array;
  width: number;
  height: number;
  cols?: number;
  contrast?: number;
  floralMode?: boolean;
}): string {
  const {
    grid,
    width,
    height,
    cols = 88,
    contrast = 1.18,
    floralMode = true,
  } = params;

  if (width <= 0 || height <= 0 || cols <= 0 || grid.length < width * height) {
    return '';
  }

  // Monospace characters are roughly twice as tall as wide (~0.52 aspect factor)
  const rows = Math.max(12, Math.round((height / width) * cols * 0.52));
  const fitted = new Float32Array(cols * rows);

  for (let r = 0; r < rows; r++) {
    const ny = r / Math.max(1, rows - 1);
    const sy = Math.min(height - 1, Math.floor(ny * height));
    for (let c = 0; c < cols; c++) {
      const nx = c / Math.max(1, cols - 1);
      const sx = Math.min(width - 1, Math.floor(nx * width));
      fitted[r * cols + c] = normalizePhotoLuminance(
        grid[sy * width + sx],
        contrast,
        0.04
      );
    }
  }

  const lines: string[] = [];
  for (let r = 0; r < rows; r++) {
    let line = '';
    for (let c = 0; c < cols; c++) {
      const cell = samplePhotoAsciiCell({
        grid: fitted,
        width: cols,
        height: rows,
        x: c,
        y: r,
        time: 0,
        edgeSensitivity: 0.22,
        floralMode,
      });
      line += cell.glyph;
    }
    lines.push(line.replace(/\s+$/, ''));
  }

  return lines.join('\n');
}
