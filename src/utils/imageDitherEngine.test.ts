import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAtkinsonDither,
  applyBayer8Dither,
  applyBlueNoiseDither,
  applyFloydSteinbergDither,
  BAYER_8X8,
  classifyMeadowPixel,
  classifyUpwardFloralSilhouette,
  normalizePhotoLuminance,
  renderAsciiTextFromGrid,
  samplePhotoAsciiCell,
} from './imageDitherEngine';

test('BAYER_8X8 matrix has 64 unique normalized thresholds from 0 to 63/64', () => {
  const flat = BAYER_8X8.flat();
  assert.equal(flat.length, 64);
  assert.equal(new Set(flat).size, 64);
  assert.equal(Math.min(...flat), 0);
  assert.equal(Math.max(...flat), 63 / 64);
});

test('Atkinson, Floyd-Steinberg, Bayer8, and BlueNoise produce crisp binary pixels matching luminance polarity', () => {
  const w = 8;
  const h = 8;
  const bright = new Float32Array(w * h).fill(0.95);
  const dark = new Float32Array(w * h).fill(0.05);

  const sum = (arr: Uint8Array) => arr.reduce((acc, v) => acc + v, 0);

  assert.ok(sum(applyAtkinsonDither(bright, w, h)) > 56);
  assert.ok(sum(applyAtkinsonDither(dark, w, h)) < 8);

  assert.ok(sum(applyFloydSteinbergDither(bright, w, h)) > 56);
  assert.ok(sum(applyFloydSteinbergDither(dark, w, h)) < 8);

  assert.ok(sum(applyBayer8Dither(bright, w, h)) > 56);
  assert.ok(sum(applyBayer8Dither(dark, w, h)) < 8);

  assert.ok(sum(applyBlueNoiseDither(bright, w, h)) > 56);
  assert.ok(sum(applyBlueNoiseDither(dark, w, h)) < 8);
});

test('samplePhotoAsciiCell emits directional edge strokes along sharp photo gradients', () => {
  const w = 6;
  const h = 6;
  const grid = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // Sharp vertical architectural seam between x=2 and x=3
      grid[y * w + x] = x >= 3 ? 0.92 : 0.01;
    }
  }

  const edgeCell = samplePhotoAsciiCell({ grid, width: w, height: h, x: 3, y: 2, time: 0 });
  assert.ok(edgeCell.edge > 0.5);
  assert.equal(edgeCell.glyph, '|');

  const shadowCell = samplePhotoAsciiCell({ grid, width: w, height: h, x: 0, y: 2, time: 0 });
  assert.equal(shadowCell.glyph, ' ');

  const floralCell = samplePhotoAsciiCell({
    grid,
    width: w,
    height: h,
    x: 5,
    y: 2,
    time: 0,
    edgeSensitivity: 0.2,
    floralMode: true,
  });
  assert.equal(floralCell.isAccent, true);
  assert.ok(floralCell.glyph.length === 1);

  assert.equal(normalizePhotoLuminance(1.4), 1);
  assert.equal(normalizePhotoLuminance(-0.3), 0);
});

test('classifyMeadowPixel separates airy sky/clouds from poppies, purple blooms, and green stems', () => {
  const clearSky = classifyMeadowPixel(0.84, 0.90, 0.96, 0.18);
  assert.equal(clearSky.kind, 'sky');
  assert.ok(clearSky.lum < 0.12);
  assert.equal(clearSky.petal, 0);

  const cloud = classifyMeadowPixel(0.95, 0.96, 0.97, 0.24);
  assert.equal(cloud.kind, 'cloud');
  assert.ok(cloud.lum > clearSky.lum && cloud.lum < 0.3);

  const redPoppy = classifyMeadowPixel(0.92, 0.18, 0.12, 0.42);
  assert.equal(redPoppy.kind, 'rose-flower');
  assert.ok(redPoppy.petal > 0.7);
  assert.ok(redPoppy.lum > 0.75);

  const lavenderBloom = classifyMeadowPixel(0.46, 0.24, 0.68, 0.74);
  assert.equal(lavenderBloom.kind, 'purple-flower');
  assert.ok(lavenderBloom.petal > 0.6);

  const skyStem = classifyMeadowPixel(0.24, 0.34, 0.18, 0.38);
  assert.equal(skyStem.kind, 'foliage');
  assert.ok(skyStem.lum > 0.5);
});

test('classifyUpwardFloralSilhouette extracts stippled lavender blooms, flower crowns, and base stems from white ground', () => {
  const whiteSky = classifyUpwardFloralSilhouette(0.99, 0.99, 1.0, 0.1);
  assert.equal(whiteSky.kind, 'sky');
  assert.equal(whiteSky.lum, 0);

  const blackCursorSpeck = classifyUpwardFloralSilhouette(0.05, 0.05, 0.05, 0.46);
  assert.equal(blackCursorSpeck.kind, 'sky');
  assert.equal(blackCursorSpeck.lum, 0);

  const softPetal = classifyUpwardFloralSilhouette(0.82, 0.76, 0.91, 0.25);
  assert.equal(softPetal.kind, 'purple-flower');
  assert.ok(softPetal.lum > 0.2 && softPetal.petal > 0.45);

  const flowerCrown = classifyUpwardFloralSilhouette(0.56, 0.44, 0.74, 0.3);
  assert.equal(flowerCrown.kind, 'rose-flower');
  assert.ok(flowerCrown.lum > 0.75 && flowerCrown.petal > 0.75);

  const baseStem = classifyUpwardFloralSilhouette(0.58, 0.52, 0.64, 0.85);
  assert.equal(baseStem.kind, 'foliage');
  assert.ok(baseStem.lum > 0.45);
});

test('renderAsciiTextFromGrid formats multi-line ASCII artwork matching dark left and bright right halves', () => {
  const w = 40;
  const h = 24;
  const grid = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      grid[y * w + x] = x >= 20 ? 0.94 : 0.01;
    }
  }

  const ascii = renderAsciiTextFromGrid({ grid, width: w, height: h, cols: 32, contrast: 1.2 });
  const lines = ascii.split('\n');
  assert.ok(lines.length >= 12);
  const middle = lines[Math.floor(lines.length / 2)];
  assert.ok(middle.includes('|') || middle.includes('✿') || middle.includes('#'));
  assert.equal(renderAsciiTextFromGrid({ grid: new Float32Array(0), width: 0, height: 0 }), '');
});
