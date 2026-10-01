const DEFAULT_PATH = '/hunts';

/**
 * Where to go after signing in: the `next` query parameter when it is a path
 * of this app, the hunts list otherwise. Refusing "//host" and absolute URLs
 * stops the link from sending the player to another site.
 */
export function nextPath(search: string): string {
  const next = new URLSearchParams(search).get('next');
  return next && next.startsWith('/') && !next.startsWith('//') ? next : DEFAULT_PATH;
}
