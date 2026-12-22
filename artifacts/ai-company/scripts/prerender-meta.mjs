import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, gzipSync, constants as zlibConstants } from 'node:zlib';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist/public');
const meta = JSON.parse(await readFile(path.join(root, 'src/data/page-meta.json'), 'utf8'));

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function replaceTag(html, pattern, replacement) {
  if (!pattern.test(html)) {
    throw new Error(`prerender: missing tag ${pattern}`);
  }
  return html.replace(pattern, replacement);
}

function applyMeta(html, route, { notFound = false } = {}) {
  const title = escapeHtml(route.title);
  const description = escapeHtml(route.description);
  const robots = escapeHtml(route.robots ?? (notFound ? 'noindex, nofollow' : 'index, follow'));
  const url = route.path ? `${meta.siteUrl}${route.path === '/' ? '/' : route.path}` : '';

  let next = html;
  next = replaceTag(next, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  next = replaceTag(next, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`);
  next = replaceTag(next, /<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${robots}" />`);
  next = replaceTag(next, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`);
  next = replaceTag(next, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`);
  next = replaceTag(next, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${title}" />`);
  next = replaceTag(next, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${description}" />`);

  if (url) {
    next = replaceTag(next, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
    next = replaceTag(next, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  } else {
    next = next.replace(/\s*<link rel="canonical" href="[^"]*" \/>/, '');
    next = next.replace(/\s*<meta property="og:url" content="[^"]*" \/>/, '');
  }
  return next;
}

async function writeCompressed(filePath, contents) {
  const buffer = Buffer.isBuffer(contents) ? contents : Buffer.from(contents);
  await writeFile(`${filePath}.gz`, gzipSync(buffer, { level: 9 }));
  await writeFile(
    `${filePath}.br`,
    brotliCompressSync(buffer, {
      params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 },
    }),
  );
}

const indexHtml = await readFile(path.join(dist, 'index.html'), 'utf8');

for (const route of meta.routes) {
  const html = applyMeta(indexHtml, route);
  const outFile = route.path === '/' ? path.join(dist, 'index.html') : path.join(dist, route.path.slice(1), 'index.html');
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, html);
}

const notFoundHtml = applyMeta(indexHtml, meta.notFound, { notFound: true });
await writeFile(path.join(dist, '404.html'), notFoundHtml);

const compressible = [];
async function walk(dir) {
  const { readdir, stat } = await import('node:fs/promises');
  for (const entry of await readdir(dir)) {
    const full = path.join(dir, entry);
    const info = await stat(full);
    if (info.isDirectory()) await walk(full);
    else if (/\.(html|js|css|svg|json|txt|xml|webmanifest|ico)$/i.test(entry) && !entry.endsWith('.gz') && !entry.endsWith('.br')) {
      compressible.push(full);
    }
  }
}
await walk(dist);
for (const file of compressible) {
  await writeCompressed(file, await readFile(file));
}

console.log(`Prerendered ${meta.routes.length} routes, wrote 404.html, compressed ${compressible.length} files.`);
