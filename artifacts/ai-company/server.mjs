import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrotliCompress, createGzip } from 'node:zlib';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(process.env.PUBLIC_DIR || path.join(root, 'dist/public'));
const meta = JSON.parse(readFileSync(path.join(root, 'src/data/page-meta.json'), 'utf8'));
const knownRoutes = new Set(meta.routes.map((route) => route.path));

const PORT = Number(process.env.PORT);
if (!PORT) {
  throw new Error('PORT environment variable is required but was not provided.');
}

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://www.googletagmanager.com https://cloud.umami.is https://checkout.stripe.com https://js.stripe.com https://*.js.stripe.com 'sha256-WFRMLsMGdvJeEZAYZrUympeBpc2cT0AELK1vPulFTTM='",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.stripe.com",
  "connect-src 'self' https://cloud.umami.is https://api-gateway.umami.dev https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://checkout.stripe.com https://api.stripe.com https://billing.stripe.com",
  "frame-src https://checkout.stripe.com https://js.stripe.com https://*.js.stripe.com https://hooks.stripe.com https://billing.stripe.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com https://billing.stripe.com",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Content-Security-Policy': CSP,
  'Cross-Origin-Opener-Policy': 'same-origin',
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.map': 'application/json; charset=utf-8',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.svg', '.json', '.webmanifest', '.txt', '.xml', '.ico']);

function safeJoin(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const resolved = path.normalize(path.join(publicDir, decoded));
  if (!resolved.startsWith(publicDir)) return null;
  return resolved;
}

function isHashedAsset(urlPath) {
  return urlPath.startsWith('/assets/');
}

function cacheControl(urlPath, filePath) {
  if (isHashedAsset(urlPath) || /\.[a-f0-9]{8,}\./i.test(path.basename(filePath))) {
    return 'public, max-age=31536000, immutable';
  }
  if (filePath.endsWith('.html')) return 'no-cache';
  return 'public, max-age=3600';
}

function negotiateEncoding(accept = '') {
  if (/\bbr\b/.test(accept)) return 'br';
  if (/\bgzip\b/.test(accept)) return 'gzip';
  return null;
}

function sendFile(req, res, filePath, status, urlPath) {
  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  const encoding = COMPRESSIBLE.has(ext) ? negotiateEncoding(req.headers['accept-encoding']) : null;
  const precompressed = encoding === 'br' ? `${filePath}.br` : encoding === 'gzip' ? `${filePath}.gz` : null;

  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': type,
    'Cache-Control': cacheControl(urlPath, filePath),
    Vary: 'Accept-Encoding',
  };

  if (precompressed && existsSync(precompressed)) {
    headers['Content-Encoding'] = encoding;
    res.writeHead(status, headers);
    createReadStream(precompressed).pipe(res);
    return;
  }

  if (encoding && COMPRESSIBLE.has(ext)) {
    headers['Content-Encoding'] = encoding;
    res.writeHead(status, headers);
    const compressor = encoding === 'br' ? createBrotliCompress() : createGzip();
    createReadStream(filePath).pipe(compressor).pipe(res);
    return;
  }

  const { size } = statSync(filePath);
  headers['Content-Length'] = size;
  res.writeHead(status, headers);
  createReadStream(filePath).pipe(res);
}

function htmlForRoute(routePath) {
  if (routePath === '/') return path.join(publicDir, 'index.html');
  return path.join(publicDir, routePath.slice(1), 'index.html');
}

function apiProxyTarget() {
  return process.env.API_PROXY_TARGET || `http://127.0.0.1:${process.env.API_PORT || '8080'}`;
}

function proxyApi(req, res) {
  let target;
  try {
    target = new URL(req.url || '/', apiProxyTarget());
  } catch {
    res.writeHead(502, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'API proxy target is invalid.' }));
    return;
  }

  const transport = target.protocol === 'https:' ? httpsRequest : httpRequest;
  const headers = { ...req.headers, host: target.host };
  const proxyReq = transport(
    {
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || (target.protocol === 'https:' ? 443 : 80),
      path: `${target.pathname}${target.search}`,
      method: req.method,
      headers,
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, {
        ...SECURITY_HEADERS,
        ...proxyRes.headers,
      });
      proxyRes.pipe(res);
    },
  );

  proxyReq.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(503, {
        ...SECURITY_HEADERS,
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-cache',
      });
    }
    res.end(JSON.stringify({ error: 'API server is unavailable.' }));
  });

  req.pipe(proxyReq);
}

const server = createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const method = req.method || 'GET';

  if (urlPath === '/api' || urlPath.startsWith('/api/')) {
    proxyApi(req, res);
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' });
    res.end();
    return;
  }

  const normalized = urlPath !== '/' && urlPath.endsWith('/') ? urlPath.slice(0, -1) : urlPath;

  if (knownRoutes.has(normalized)) {
    const filePath = htmlForRoute(normalized);
    if (existsSync(filePath)) {
      sendFile(req, res, filePath, 200, normalized);
      return;
    }
  }

  const candidate = safeJoin(normalized === '/' ? '/index.html' : normalized);
  if (candidate && existsSync(candidate) && statSync(candidate).isFile()) {
    sendFile(req, res, candidate, 200, normalized);
    return;
  }

  const notFound = path.join(publicDir, '404.html');
  if (existsSync(notFound)) {
    sendFile(req, res, notFound, 404, '/404.html');
    return;
  }

  res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Serving ${publicDir} on port ${PORT}`);
});
