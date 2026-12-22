let pending;

/** Loads the GSAP motion chunk once, or resolves null when the visitor prefers reduced motion. */
export function loadMotion() {
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return Promise.resolve(null);
  pending ??= import('./motion.js');
  return pending;
}
