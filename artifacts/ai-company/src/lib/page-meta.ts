import { useEffect } from 'react';
import pageMeta from '@/data/page-meta.json';

export const SITE_URL = pageMeta.siteUrl;

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  robots?: string;
}

export const ROUTE_META: PageMeta[] = pageMeta.routes;
export const NOT_FOUND_META: PageMeta = pageMeta.notFound;

export function metaForPath(path: string): PageMeta {
  const normalized = path === '' ? '/' : path.replace(/\/$/, '') || '/';
  return ROUTE_META.find((route) => route.path === normalized) ?? NOT_FOUND_META;
}

function upsertMeta(selector: string, attrs: Record<string, string>, content: string): () => void {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  const created = !el;
  const previous = el?.getAttribute('content');
  if (!el) {
    el = document.createElement('meta');
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return () => {
    if (created) el?.remove();
    else if (previous === null) el?.removeAttribute('content');
    else if (previous !== undefined) el?.setAttribute('content', previous);
  };
}

/** Sets title, description, canonical, Open Graph, Twitter, and robots tags for a client-side route. */
export function usePageMeta(meta: PageMeta): void {
  useEffect(() => {
    const previousTitle = document.title;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const previousHref = canonical?.getAttribute('href');
    const robots = meta.robots ?? 'index, follow';
    const url = meta.path ? `${SITE_URL}${meta.path === '/' ? '/' : meta.path}` : '';

    document.title = meta.title;
    if (canonical) {
      if (url) canonical.setAttribute('href', url);
      else canonical.removeAttribute('href');
    }

    const restorers = [
      upsertMeta('meta[name="description"]', { name: 'description' }, meta.description),
      upsertMeta('meta[name="robots"]', { name: 'robots' }, robots),
      upsertMeta('meta[property="og:title"]', { property: 'og:title' }, meta.title),
      upsertMeta('meta[property="og:description"]', { property: 'og:description' }, meta.description),
      upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, meta.title),
      upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, meta.description),
    ];

    if (url) {
      restorers.push(upsertMeta('meta[property="og:url"]', { property: 'og:url' }, url));
    }

    return () => {
      document.title = previousTitle;
      if (canonical) {
        if (previousHref) canonical.setAttribute('href', previousHref);
        else canonical.removeAttribute('href');
      }
      restorers.forEach((restore) => restore());
    };
  }, [meta]);
}

export function useRouteMeta(path: string): void {
  usePageMeta(metaForPath(path));
}
