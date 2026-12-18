import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASCII_RAMPS,
  buildProjectAsciiBlueprint,
  sampleAsciiCell,
  sampleBotanicalHalftoneField,
} from './asciiField';

test('sampleAsciiCell returns bounded intensity and valid glyph across all 4 modes and 3 charsets', () => {
  const modes = ['wave', 'topology', 'attractor', 'tunnel'] as const;
  const charsets = ['classic', 'binary', 'blocks'] as const;

  for (const mode of modes) {
    for (const charset of charsets) {
      const sample = sampleAsciiCell({
        col: 12,
        row: 8,
        cols: 40,
        rows: 20,
        time: 1.5,
        mode,
        charset,
        pointerX: 0.3,
        pointerY: 0.4,
        ripples: [{ x: 0.3, y: 0.4, age: 0.1 }],
      });

      assert.ok(sample.intensity >= 0 && sample.intensity <= 1);
      assert.ok(sample.accent >= 0 && sample.accent <= 1);
      assert.ok(ASCII_RAMPS[charset].includes(sample.glyph));
    }
  }
});

test('pointer proximity increases accent weight near pointer coordinates', () => {
  const near = sampleAsciiCell({
    col: 20,
    row: 10,
    cols: 41,
    rows: 21,
    time: 0,
    mode: 'wave',
    pointerX: 0.5,
    pointerY: 0.5,
    ripples: [],
  });

  const far = sampleAsciiCell({
    col: 0,
    row: 0,
    cols: 41,
    rows: 21,
    time: 0,
    mode: 'wave',
    pointerX: 0.5,
    pointerY: 0.5,
    ripples: [],
  });

  assert.ok(near.accent > far.accent);
});

test('sampleBotanicalHalftoneField yields bounded density, hueMix, and reactive pointer bloom', () => {
  const active = sampleBotanicalHalftoneField({
    nx: 0.34,
    ny: 0.74,
    aspect: 1.6,
    time: 1.2,
    pointerX: 0.34,
    pointerY: 0.74,
    ripples: [{ x: 0.34, y: 0.74, age: 0.05 }],
    variant: 'hero',
  });
  assert.ok(active.density > 0.3 && active.density <= 1);
  assert.ok(active.hueMix >= 0 && active.hueMix <= 1);
  assert.ok(active.accent > 0.5);
  assert.ok(active.glyph.length === 1);

  const edge = sampleBotanicalHalftoneField({
    nx: 0.1,
    ny: 0.46,
    aspect: 1.0,
    time: 0.5,
    pointerX: -1,
    pointerY: -1,
    ripples: [],
    variant: 'edge',
  });
  assert.ok(edge.density > 0.2);
});

test('buildProjectAsciiBlueprint produces exact rectangular frame dimensions across charsets', () => {
  const lines = buildProjectAsciiBlueprint(3, 32, 10, 0.5, 'blocks');
  assert.equal(lines.length, 10);
  assert.ok(lines.every((line) => line.length === 32));
  assert.equal(lines[0].startsWith('+'), true);
  assert.equal(lines[0].endsWith('+'), true);
  assert.equal(lines[1].startsWith('|'), true);
});
