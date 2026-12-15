import type { Plugin } from 'vite';

/**
 * Production-only security policy for the static site.
 *
 * Replit serves the built site as static files, so these travel as <meta> tags
 * in index.html. A <meta> CSP cannot set frame-ancestors, and Permissions-Policy
 * has no <meta> form, so framing is guarded in src/lib/frame-guard.ts instead.
 * Dev builds are left alone: Vite's dev server relies on inline scripts.
 */
export function securityHeaders(): Plugin {
  // Analytics may load from a custom Umami host; allow exactly that origin.
  const umamiScript = process.env.VITE_UMAMI_SCRIPT_URL?.trim() || 'https://cloud.umami.is/script.js';
  const umamiOrigin = new URL(umamiScript).origin;
  // Umami Cloud's tracker reports to its API gateway rather than the script host.
  const umamiConnect = umamiOrigin === 'https://cloud.umami.is' ? `${umamiOrigin} https://api-gateway.umami.dev` : umamiOrigin;

  const csp = [
    "default-src 'self'",
    `script-src 'self' ${umamiOrigin}`,
    // Inline style attributes come from React and framer-motion animations.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    `connect-src 'self' ${umamiConnect}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests',
  ].join('; ');

  return {
    name: 'turtledove-security-headers',
    apply: 'build',
    // Placed right after <meta charset> so it precedes every resource it governs.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(
          /(<meta charset="UTF-8" \/>)/,
          `$1\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />` +
            `\n    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
        ),
    },
  };
}
