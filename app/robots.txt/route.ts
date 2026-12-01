import { cmsStore } from '@/lib/cms-store';
import { getPersistedSeoSettings } from '@/lib/seo-storage';

export const dynamic = 'force-dynamic';

export async function GET() {
  const persisted = getPersistedSeoSettings();
  const settings = cmsStore.getTechnicalSeoSettings();

  const content =
    persisted.siteIndexing === 'noindex'
      ? `# DailysMagazine - Sitewide Noindex Active\nUser-agent: *\nDisallow: /`
      : persisted.robotsTxt ||
        settings.robotsTxt ||
        `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: https://dailysmagazine.com/sitemap.xml`;

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
