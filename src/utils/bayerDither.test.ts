import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BAYER_4X4,
  ditherLuminanceAt,
  sampleKineticDitherField,
} from './bayerDither';

test('BAYER_4X4 matrix contains 16 unique normalized thresholds from 0 to 15/16', () => {
  const flat = BAYER_4X4.flat();
  assert.equal(flat.length, 16);
  const unique = new Set(flat);
  assert.equal(unique.size, 16);
  assert.equal(Math.min(...flat), 0);
  assert.equal(Math.max(...flat), 15 / 16);
});

test('sampleKineticDitherField produces bounded output and amplifies accent near pointer', () => {
  const near = sampleKineticDitherField({
    col: 20,
    row: 12,
    cols: 41,
    rows: 25,
    time: 1.4,
    scrollProgress: 0.25,
    pointerX: 0.5,
    pointerY: 0.5,
    ripples: [{ x: 0.5, y: 0.5, age: 0.1 }],
  });

  const far = sampleKineticDitherField({
    col: 0,
    row: 0,
    cols: 41,
    rows: 25,
    time: 1.4,
    scrollProgress: 0.25,
    pointerX: 0.5,
    pointerY: 0.5,
    ripples: [],
  });

  assert.ok(near.intensity >= 0 && near.intensity <= 1);
  assert.ok(near.accent > far.accent);
  assert.equal(typeof near.dithered, 'boolean');
  assert.equal(near.glyph.length, 1);
});

test('ditherLuminanceAt thresholds white on and black off reliably', () => {
  const dark = ditherLuminanceAt(0.01, 2, 2, 0);
  const bright = ditherLuminanceAt(0.98, 2, 2, 0);

  assert.equal(dark.on, false);
  assert.equal(bright.on, true);
});
