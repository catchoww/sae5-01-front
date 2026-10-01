/**
 * Moving sea for a full-screen page. Place it first inside a `relative
 * overflow-hidden` container: the wave texture drifts slowly on its own
 * layer (a transform, so the browser does not repaint the page), under the
 * same dark edges as surface-sea.
 */
export function SeaBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* One texture tile wider than the screen, so the drift never shows an edge */}
      <div className="absolute inset-y-0 right-0 -left-80 animate-sea-drift sea-waves" />
      <div className="absolute inset-0 sea-vignette" />
    </div>
  );
}
