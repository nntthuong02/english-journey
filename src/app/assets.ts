export function getBaseUrl(): string {
  const raw = import.meta.env?.BASE_URL;
  if (typeof raw === 'string' && raw.length > 0) {
    return raw.endsWith('/') ? raw : `${raw}/`;
  }
  return '/';
}

/**
 * Resolves a public asset path (e.g. '/img/ui/star.png' or 'img/ui/star.png')
 * against Vite's BASE_URL so subpath deployments like '/english-journey/' work without 404s.
 */
export function assetUrl(path: string): string {
  const trimmed = path.trim();
  if (!trimmed) return trimmed;
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }
  const base = getBaseUrl();
  if (base !== '/' && trimmed.startsWith(base)) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^\/+/, '');
  return `${base}${normalized}`;
}
