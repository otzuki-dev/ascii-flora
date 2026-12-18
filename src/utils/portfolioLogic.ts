export type ProjectCategory = 'all' | 'products' | 'systems' | 'experiments';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface PortfolioProject {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'all'>;
  categoryLabel: string;
  year: string;
  client: string;
  role: string;
  summary: string;
  challenge: string;
  solution: string;
  image: string;
  imageAlt: string;
  layoutSpan: 'wide' | 'standard';
  asciiSeed: number;
  architectureStack: string[];
  metrics: ProjectMetric[];
  liveDomain: string;
}

export interface FloatingSlideTransform {
  offset: number;
  translateXPercent: number;
  translateZ: number;
  scale: number;
  rotateY: number;
  opacity: number;
  zIndex: number;
  isActive: boolean;
}

export interface ContactBriefInput {
  name: string;
  email: string;
  scope: string;
  message: string;
}

export interface ContactBriefValidation {
  valid: boolean;
  errors: Partial<Record<keyof ContactBriefInput, string>>;
}

export function filterProjects<T extends { category: Exclude<ProjectCategory, 'all'> }>(
  items: readonly T[],
  category: ProjectCategory
): T[] {
  if (category === 'all') {
    return [...items];
  }
  return items.filter((item) => item.category === category);
}

export function wrapSlideIndex(index: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return ((index % total) + total) % total;
}

/**
 * Calculates compositor-only 3D transforms for floating parallax slide cards.
 */
export function computeFloatingSlideTransform(
  slideIndex: number,
  activeIndex: number,
  total: number
): FloatingSlideTransform {
  if (total <= 0) {
    return {
      offset: 0,
      translateXPercent: 0,
      translateZ: 0,
      scale: 1,
      rotateY: 0,
      opacity: 1,
      zIndex: 10,
      isActive: true,
    };
  }

  let offset = slideIndex - activeIndex;
  while (offset > total / 2) {
    offset -= total;
  }
  while (offset < -total / 2) {
    offset += total;
  }

  const absOffset = Math.abs(offset);
  const isActive = absOffset < 0.45;
  const clampedAbs = Math.min(absOffset, 2.6);

  return {
    offset,
    translateXPercent: offset * 72,
    translateZ: -clampedAbs * 135,
    scale: Math.max(0.7, 1 - clampedAbs * 0.13),
    rotateY: Math.max(-22, Math.min(22, offset * -11.5)),
    opacity:
      absOffset > 2.35
        ? 0
        : absOffset <= 1.35
        ? 1
        : Math.max(0, 1 - (absOffset - 1.35) / 1.0),
    zIndex: 30 - Math.round(absOffset * 6),
    isActive,
  };
}

export type Locale = 'en' | 'uk' | 'ru';

export function normalizeLocale(value?: string | null): Locale {
  if (value === 'uk' || value === 'ru' || value === 'en') {
    return value;
  }
  return 'en';
}

export function validateContactBrief(
  input: ContactBriefInput,
  messages?: Partial<Record<keyof ContactBriefInput, string>>
): ContactBriefValidation {
  const errors: Partial<Record<keyof ContactBriefInput, string>> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = messages?.name ?? 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.email.trim())) {
    errors.email = messages?.email ?? 'Please enter a valid email address.';
  }

  if (!input.scope.trim()) {
    errors.scope = messages?.scope ?? 'Please select an engagement scope.';
  }

  if (!input.message.trim() || input.message.trim().length < 12) {
    errors.message =
      messages?.message ?? 'Please share a bit more context (at least 12 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
