import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFloatingSlideTransform,
  filterProjects,
  normalizeLocale,
  validateContactBrief,
  wrapSlideIndex,
} from './portfolioLogic';

test('filterProjects returns all items for all and filters specific categories', () => {
  const items = [
    { id: '1', category: 'products' as const },
    { id: '2', category: 'systems' as const },
    { id: '3', category: 'experiments' as const },
  ];

  assert.equal(filterProjects(items, 'all').length, 3);
  assert.deepEqual(
    filterProjects(items, 'systems').map((i) => i.id),
    ['2']
  );
});

test('wrapSlideIndex wraps both negative and overflowing indices cleanly', () => {
  assert.equal(wrapSlideIndex(-1, 5), 4);
  assert.equal(wrapSlideIndex(5, 5), 0);
  assert.equal(wrapSlideIndex(2, 5), 2);
  assert.equal(wrapSlideIndex(3, 0), 0);
});

test('computeFloatingSlideTransform marks active card centered with highest zIndex', () => {
  const active = computeFloatingSlideTransform(1, 1, 5);
  const side = computeFloatingSlideTransform(2, 1, 5);

  assert.equal(active.isActive, true);
  assert.equal(active.translateXPercent, 0);
  assert.equal(active.scale, 1);
  assert.equal(active.opacity, 1);
  assert.ok(active.zIndex > side.zIndex);
  assert.equal(side.isActive, false);
  assert.equal(side.opacity, 1);
  assert.ok(side.translateXPercent > 0);

  const gliding = computeFloatingSlideTransform(1, 0.75, 5);
  assert.equal(gliding.isActive, true);
  assert.ok(gliding.translateXPercent > 15 && gliding.translateXPercent < 25);
});

test('validateContactBrief rejects invalid email and short message and accepts valid brief', () => {
  const invalid = validateContactBrief({
    name: 'A',
    email: 'not-an-email',
    scope: '',
    message: 'Hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.scope);
  assert.ok(invalid.errors.message);

  const customError = validateContactBrief(
    { name: '', email: 'ok@ok.dev', scope: 'Web', message: 'Long enough context here' },
    { name: 'Введіть ім’я' }
  );
  assert.equal(customError.valid, false);
  assert.equal(customError.errors.name, 'Введіть ім’я');

  const valid = validateContactBrief({
    name: 'Elena Vance',
    email: 'elena@krono.design',
    scope: 'Design System',
    message: 'We need a unified multi-theme component library and interactive portal.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('normalizeLocale supports en, uk, and ru with fallback to en', () => {
  assert.equal(normalizeLocale('en'), 'en');
  assert.equal(normalizeLocale('uk'), 'uk');
  assert.equal(normalizeLocale('ru'), 'ru');
  assert.equal(normalizeLocale('fr'), 'en');
  assert.equal(normalizeLocale(null), 'en');
});
