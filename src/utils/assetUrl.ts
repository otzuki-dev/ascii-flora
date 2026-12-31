const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix root-relative asset paths with the Vite base (e.g. /ascii-flora on GitHub Pages). */
export function assetUrl(path: string): string {
  return path.startsWith('/') ? `${base}${path}` : path;
}
