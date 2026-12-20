import { DitherAlgorithm } from './imageDitherEngine';

export interface LabUrlState {
  algorithm: DitherAlgorithm;
  contrast: number;
  filterDisabled: boolean;
  compareMode: boolean;
  splitPercent: number;
}

export const LAB_URL_DEFAULTS: LabUrlState = {
  algorithm: 'blue-noise',
  contrast: 1.18,
  filterDisabled: false,
  compareMode: false,
  splitPercent: 50,
};

const ALGORITHMS: readonly DitherAlgorithm[] = [
  'atkinson',
  'blue-noise',
  'floyd-steinberg',
  'bayer8',
  'ascii',
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const isAlgorithm = (value: string | null): value is DitherAlgorithm =>
  value !== null && (ALGORITHMS as readonly string[]).includes(value);

export function parseLabSearchState(search: string): LabUrlState {
  const params = new URLSearchParams(search);
  const algorithmParam = params.get('dither');
  const algorithm = isAlgorithm(algorithmParam) ? algorithmParam : LAB_URL_DEFAULTS.algorithm;

  const contrastRaw = Number(params.get('contrast'));
  const contrast =
    params.has('contrast') && Number.isFinite(contrastRaw)
      ? Math.round(clamp(contrastRaw, 0.9, 1.6) * 100) / 100
      : LAB_URL_DEFAULTS.contrast;

  const filterDisabled = params.get('filter') === 'off';
  const compareMode = !filterDisabled && params.get('compare') === '1';

  const splitRaw = Number(params.get('split'));
  const splitPercent =
    compareMode && params.has('split') && Number.isFinite(splitRaw)
      ? Math.round(clamp(splitRaw, 0, 100))
      : LAB_URL_DEFAULTS.splitPercent;

  return { algorithm, contrast, filterDisabled, compareMode, splitPercent };
}

export function serializeLabSearchState(state: LabUrlState, currentSearch = ''): string {
  const params = new URLSearchParams(currentSearch);
  params.delete('dither');
  params.delete('contrast');
  params.delete('filter');
  params.delete('compare');
  params.delete('split');

  const normalized = parseLabSearchState(
    `?${new URLSearchParams([
      ['dither', state.algorithm],
      ['contrast', String(state.contrast)],
      ['filter', state.filterDisabled ? 'off' : 'on'],
      ['compare', state.compareMode ? '1' : '0'],
      ['split', String(state.splitPercent)],
    ]).toString()}`
  );

  if (normalized.algorithm !== LAB_URL_DEFAULTS.algorithm) {
    params.set('dither', normalized.algorithm);
  }
  if (normalized.contrast !== LAB_URL_DEFAULTS.contrast) {
    params.set('contrast', String(Number(normalized.contrast.toFixed(2))));
  }
  if (normalized.filterDisabled) {
    params.set('filter', 'off');
  }
  if (normalized.compareMode) {
    params.set('compare', '1');
    if (normalized.splitPercent !== LAB_URL_DEFAULTS.splitPercent) {
      params.set('split', String(normalized.splitPercent));
    }
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}
