/**
 * Prefixes root-relative paths with Astro's configured `base`.
 * Works seamlessly both on project subpaths (/my-new-portfolio/) and custom domains (/).
 */
export function withBase(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!base) return normalized;
  return normalized === '/' ? `${base}/` : `${base}${normalized}`;
}
