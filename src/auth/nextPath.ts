const DEFAULT_PATH = '/hunts';
/** Any origin does: only whether the path stays on it matters. */
const APP_ORIGIN = 'https://app.invalid';

/** The browser reads "//host", "/\host" or "/<tab>/host" as another site. */
function staysOnApp(path: string): boolean {
  try {
    return new URL(path, APP_ORIGIN).origin === APP_ORIGIN;
  } catch {
    return false;
  }
}

/**
 * Where to go after signing in: the `next` query parameter when it is a path
 * of this app, the hunts list otherwise. Refusing the paths that lead to
 * another host and absolute URLs stops the link from sending the player to
 * another site.
 */
export function nextPath(search: string): string {
  const next = new URLSearchParams(search).get('next');
  return next && next.startsWith('/') && staysOnApp(next) ? next : DEFAULT_PATH;
}
