import assert from 'node:assert/strict';
import {
  LAB_URL_DEFAULTS,
  parseLabSearchState,
  serializeLabSearchState,
} from './labUrlState';

const parsed = parseLabSearchState('?dither=bayer8&contrast=1.37&compare=1&split=120&keep=yes');
assert.equal(parsed.algorithm, 'bayer8');
assert.equal(parsed.contrast, 1.37);
assert.equal(parsed.compareMode, true);
assert.equal(parsed.splitPercent, 100);
assert.equal(parseLabSearchState('?compare=1&filter=off').compareMode, false);
assert.equal(parseLabSearchState('?compare=1&filter=off').filterDisabled, true);
assert.equal(
  serializeLabSearchState(LAB_URL_DEFAULTS, '?keep=yes'),
  '?keep=yes'
);
assert.equal(
  serializeLabSearchState(
    { algorithm: 'atkinson', contrast: 1.18, filterDisabled: false, compareMode: false, splitPercent: 50 },
    '?keep=yes'
  ),
  '?keep=yes&dither=atkinson'
);
assert.equal(
  serializeLabSearchState(
    { algorithm: 'blue-noise', contrast: 1.37, filterDisabled: false, compareMode: true, splitPercent: 30 },
    '?notfound=1'
  ),
  '?notfound=1&contrast=1.37&compare=1&split=30'
);
