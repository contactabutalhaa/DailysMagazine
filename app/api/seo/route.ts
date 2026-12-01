import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getPersistedSeoSettings, savePersistedSeoSettings } from '@/lib/seo-storage';
import { cmsStore } from '@/lib/cms-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const persisted = getPersistedSeoSettings();
    return NextResponse.json(persisted);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const updates: Record<string, any> = {};

    if (body.siteIndexing === 'index' || body.siteIndexing === 'noindex') {
      updates.siteIndexing = body.siteIndexing;
    }
    if (typeof body.robotsTxt === 'string') {
      updates.robotsTxt = body.robotsTxt;
    }

    const saved = savePersistedSeoSettings(updates);

    try {
      cmsStore.updateTechnicalSeoSettings(updates);
    } catch (e) {
      // Disk write succeeded
    }

    // Revalidate entire layout & robots.txt so public pages reflect new index/noindex immediately
    try {
      revalidatePath('/', 'layout');
      revalidatePath('/robots.txt');
    } catch (e) {
      // Ignore revalidation errors in non-standard contexts
    }

    return NextResponse.json({ success: true, settings: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
