import fs from 'fs';
import path from 'path';

export type SiteIndexingMode = 'index' | 'noindex';

export interface PersistedSeoSettings {
  siteIndexing: SiteIndexingMode;
  robotsTxt?: string;
}

const STORAGE_FILE = path.join(process.cwd(), 'data', 'seo-settings.json');

const DEFAULT_PERSISTED_SEO: PersistedSeoSettings = {
  siteIndexing: 'noindex',
};

function ensureStorageFile(): void {
  try {
    const dir = path.dirname(STORAGE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(STORAGE_FILE)) {
      fs.writeFileSync(STORAGE_FILE, JSON.stringify(DEFAULT_PERSISTED_SEO, null, 2), 'utf8');
    }
  } catch (err) {
    console.error('Failed to ensure seo-settings.json:', err);
  }
}

export function getPersistedSeoSettings(): PersistedSeoSettings {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const raw = fs.readFileSync(STORAGE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PERSISTED_SEO,
        ...parsed,
        siteIndexing: parsed?.siteIndexing === 'index' ? 'index' : 'noindex',
      };
    }
    return DEFAULT_PERSISTED_SEO;
  } catch (err) {
    return DEFAULT_PERSISTED_SEO;
  }
}

export function getSiteIndexingMode(): SiteIndexingMode {
  return getPersistedSeoSettings().siteIndexing;
}

export function savePersistedSeoSettings(updates: Partial<PersistedSeoSettings>): PersistedSeoSettings {
  try {
    ensureStorageFile();
    const current = getPersistedSeoSettings();
    const next: PersistedSeoSettings = {
      ...current,
      ...updates,
      siteIndexing:
        updates.siteIndexing === 'index' || updates.siteIndexing === 'noindex'
          ? updates.siteIndexing
          : current.siteIndexing,
    };
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(next, null, 2), 'utf8');
    return next;
  } catch (err) {
    console.error('Failed to save seo-settings.json:', err);
    return getPersistedSeoSettings();
  }
}
