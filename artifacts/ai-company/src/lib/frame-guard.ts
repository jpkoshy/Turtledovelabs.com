/**
 * Clickjacking guard. The static host can't send X-Frame-Options or a
 * frame-ancestors header, so on the production domain the site renders nothing
 * inside another site's frame (leaving nothing to click) and asks to move to
 * the top window, which browsers may refuse without a user gesture.
 * Other hosts (Replit's preview pane, local dev) are left alone.
 */
const PRODUCTION_HOST = 'www.turtledovelabs.com';

export function guardAgainstFraming(): boolean {
  if (typeof window === 'undefined' || window.location.hostname !== PRODUCTION_HOST) return false;
  if (window.top === window.self) return false;
  try {
    window.top!.location.href = window.location.href;
  } catch {
    // Sandboxed frames can't navigate the parent; rendering nothing still protects.
  }
  return true;
}
