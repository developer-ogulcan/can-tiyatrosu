import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { NAV, FOOTER_LINKS } from '../lib/site';
import { getCleanSlug } from '../lib/slug';

const playRoutes = {
  cocuk: 'cocuk-oyunlari',
  yetiskin: 'yetiskin-oyunlari',
  etkinlik: 'etkinlikler',
} as const;

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site, url }) => {
  const origin = (site ?? url).origin;
  const paths = new Set<string>(['/', '/basvurular/can-akademi', '/performanslar/etkinlikler']);

  for (const item of NAV) {
    paths.add(item.href);
    item.children?.forEach((c) => paths.add(c.href));
  }
  Object.values(FOOTER_LINKS)
    .flat()
    .forEach((l) => paths.add(l.href));

  const plays = await getCollection('plays');
  plays.forEach((p) => paths.add(`/performanslar/${playRoutes[p.data.category]}/${p.id}`));

  const workshopPages = await getCollection('workshopPages');
  workshopPages.forEach((p) => paths.add(`/atolyeler/${p.id}`));

  const announcements = await getCollection('announcements');
  announcements.forEach((entry) => paths.add(`/haberler/${entry.id}`));

  const serviceDetails = await getCollection('serviceDetails');
  serviceDetails.forEach((entry) => paths.add(`/hizmetler/${getCleanSlug(entry)}`));

  const pageSeo = await getCollection('pageSeo');
  const noindexPaths = new Set(
    pageSeo.flatMap((entry) =>
      (entry.data.pages ?? [])
        .filter((page) => page.noindex)
        .map((page) => page.path.replace(/\/+$/, '') || '/'),
    ),
  );

  const urls = [...paths]
    .filter((p) => p.startsWith('/') && !p.startsWith('/admin') && !noindexPaths.has(p))
    .sort()
    .map((p) => {
      const priority = p === '/' ? '1.0' : p === '/bilet' || p === '/performanslar' ? '0.9' : '0.7';
      return `  <url><loc>${escapeXml(origin + p)}</loc><priority>${priority}</priority></url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};