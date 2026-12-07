/**
 * Resolves static asset URLs from `public/` safely across both root hosting (`/`)
 * and subpath deployments such as GitHub Pages (`/<repo>/` or `./`).
 */
export const assetUrl = (path) => {
  if (!path || typeof path !== 'string') return path;
  if (/^(?:https?:|data:|blob:|mailto:|#)/i.test(path)) return path;
  const clean = path.replace(/^\/+/, '');
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? `${base}${clean}` : `${base}/${clean}`;
};

/**
 * Resolves a public asset into a full `http(s)://...` URL for external AR viewers
 * (Scene Viewer / Quick Look) and browser downloads.
 */
export const absoluteAssetUrl = (path) => {
  const rel = assetUrl(path);
  if (!rel || typeof window === 'undefined') return rel;
  try {
    return new URL(rel, window.location.href).href;
  } catch {
    return rel;
  }
};
