import fs from 'node:fs';
import path from 'node:path';
import { and, eq } from 'drizzle-orm';
import type {
  CustomQrItem,
  FullSiteDatabase,
  GuestbookMessage,
  GuestbookStatus,
  MediaAsset,
  SiteContentBundle,
} from '../src/types/site.ts';
import { createInitialDatabase, DEFAULT_PROFILE_PORTRAIT_URL } from './defaultData.ts';
import { db, SITE_OWNER_ID } from './db.ts';
import { siteState } from './schema.ts';

const SITE_ROW_ID = 'primary';
const LEGACY_DB_FILE = path.resolve('data', 'site-db.json');

export interface SiteDataRepository {
  initialize(): Promise<void>;
  getDatabase(): Promise<FullSiteDatabase>;
  saveDatabase(database: FullSiteDatabase): Promise<void>;
  getPublished(): Promise<SiteContentBundle>;
  getDraft(): Promise<SiteContentBundle>;
  updateDraft(partial: Partial<SiteContentBundle>): Promise<FullSiteDatabase>;
  publishDraft(): Promise<FullSiteDatabase>;
  discardDraft(): Promise<FullSiteDatabase>;
  recordVisit(): Promise<void>;
  recordSocialClick(socialId: string): Promise<void>;
  recordVideoView(videoId: string): Promise<void>;
  addGuestbookMessage(input: { authorName: string; authorLocation?: string; message: string }): Promise<GuestbookMessage>;
  updateGuestbookStatus(id: string, status: GuestbookStatus): Promise<FullSiteDatabase>;
  deleteGuestbookMessage(id: string): Promise<FullSiteDatabase>;
  addMediaAsset(asset: MediaAsset): Promise<FullSiteDatabase>;
  deleteMediaAsset(id: string): Promise<FullSiteDatabase>;
  addCustomQr(item: CustomQrItem): Promise<FullSiteDatabase>;
  deleteCustomQr(id: string): Promise<FullSiteDatabase>;
  resetAnalytics(): Promise<FullSiteDatabase>;
  importFullDatabase(bundle: FullSiteDatabase): Promise<FullSiteDatabase>;
}

function getInitialDatabase(): FullSiteDatabase {
  try {
    if (!fs.existsSync(LEGACY_DB_FILE)) return createInitialDatabase();
    const parsed = JSON.parse(fs.readFileSync(LEGACY_DB_FILE, 'utf-8')) as FullSiteDatabase;
    if (parsed?.published?.profile && parsed?.draft?.profile && parsed.analytics) return parsed;
  } catch {
    // Fall back to the built-in seed only when no valid local database can be migrated.
  }
  return createInitialDatabase();
}

const LEGACY_DEFAULT_PORTRAIT_URL = '/assets/aistudio/IMG_0144_3c59951a.HEIC';

function migrateDefaultPortrait(database: FullSiteDatabase): FullSiteDatabase {
  let changed = false;
  const updateBundle = (bundle: SiteContentBundle) => {
    if (bundle.profile.portraitUrl !== LEGACY_DEFAULT_PORTRAIT_URL) return bundle;
    changed = true;
    return {
      ...bundle,
      profile: { ...bundle.profile, portraitUrl: DEFAULT_PROFILE_PORTRAIT_URL },
    };
  };
  const published = updateBundle(database.published);
  const draft = updateBundle(database.draft);
  const mediaLibrary = database.mediaLibrary.map((asset) => {
    if (asset.id !== 'med-khaled-portrait' || asset.url !== LEGACY_DEFAULT_PORTRAIT_URL) return asset;
    changed = true;
    return { ...asset, url: DEFAULT_PROFILE_PORTRAIT_URL };
  });

  return changed ? { ...database, published, draft, mediaLibrary } : database;
}

class NeonSiteRepository implements SiteDataRepository {
  async initialize(): Promise<void> {
    await db
      .insert(siteState)
      .values({ id: SITE_ROW_ID, userId: SITE_OWNER_ID, payload: getInitialDatabase() })
      .onConflictDoNothing();
    await this.mutateDatabase(migrateDefaultPortrait);
  }

  private async readDatabase(): Promise<FullSiteDatabase> {
    const [record] = await db
      .select({ payload: siteState.payload })
      .from(siteState)
      .where(and(eq(siteState.id, SITE_ROW_ID), eq(siteState.userId, SITE_OWNER_ID)))
      .limit(1);

    if (!record) throw new Error('Site data has not been initialized.');
    return record.payload;
  }

  private async mutateDatabase(
    update: (database: FullSiteDatabase) => FullSiteDatabase,
  ): Promise<FullSiteDatabase> {
    return db.transaction(async (transaction) => {
      const [record] = await transaction
        .select({ payload: siteState.payload })
        .from(siteState)
        .where(and(eq(siteState.id, SITE_ROW_ID), eq(siteState.userId, SITE_OWNER_ID)))
        .for('update')
        .limit(1);

      if (!record) throw new Error('Site data has not been initialized.');
      const updated = update(record.payload);
      if (updated === record.payload) return record.payload;
      await transaction
        .update(siteState)
        .set({ payload: updated, updatedAt: new Date() })
        .where(and(eq(siteState.id, SITE_ROW_ID), eq(siteState.userId, SITE_OWNER_ID)));
      return updated;
    });
  }

  async getDatabase(): Promise<FullSiteDatabase> {
    return this.readDatabase();
  }

  async saveDatabase(database: FullSiteDatabase): Promise<void> {
    const result = await db
      .update(siteState)
      .set({ payload: database, updatedAt: new Date() })
      .where(and(eq(siteState.id, SITE_ROW_ID), eq(siteState.userId, SITE_OWNER_ID)))
      .returning({ id: siteState.id });

    if (result.length === 0) throw new Error('Site data has not been initialized.');
  }

  async getPublished(): Promise<SiteContentBundle> {
    return (await this.readDatabase()).published;
  }

  async getDraft(): Promise<SiteContentBundle> {
    return (await this.readDatabase()).draft;
  }

  async updateDraft(partial: Partial<SiteContentBundle>): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      draft: { ...database.draft, ...partial },
      hasUnpublishedDraft: true,
    }));
  }

  async publishDraft(): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      published: JSON.parse(JSON.stringify(database.draft)) as SiteContentBundle,
      hasUnpublishedDraft: false,
      lastPublishedAt: new Date().toISOString(),
    }));
  }

  async discardDraft(): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      draft: JSON.parse(JSON.stringify(database.published)) as SiteContentBundle,
      hasUnpublishedDraft: false,
    }));
  }

  async recordVisit(): Promise<void> {
    await this.mutateDatabase((database) => {
      const today = new Date().toISOString().slice(0, 10);
      const existing = database.analytics.dailyStats.find((stat) => stat.date === today);
      database.analytics.totalVisits += 1;
      if (existing) {
        existing.visits += 1;
      } else {
        database.analytics.dailyStats.push({ date: today, visits: 1, clicks: 0 });
        if (database.analytics.dailyStats.length > 14) {
          database.analytics.dailyStats = database.analytics.dailyStats.slice(-14);
        }
      }
      return database;
    });
  }

  async recordSocialClick(socialId: string): Promise<void> {
    await this.mutateDatabase((database) => {
      const today = new Date().toISOString().slice(0, 10);
      const existing = database.analytics.dailyStats.find((stat) => stat.date === today);
      database.analytics.totalSocialClicks += 1;
      if (existing) {
        existing.clicks += 1;
      } else {
        database.analytics.dailyStats.push({ date: today, visits: 0, clicks: 1 });
      }
      for (const account of database.published.socialAccounts) {
        if (account.id === socialId) account.clicks += 1;
      }
      for (const account of database.draft.socialAccounts) {
        if (account.id === socialId) account.clicks += 1;
      }
      return database;
    });
  }

  async recordVideoView(videoId: string): Promise<void> {
    await this.mutateDatabase((database) => {
      database.analytics.totalVideoViews += 1;
      for (const video of database.published.videos) {
        if (video.id === videoId) video.views += 1;
      }
      for (const video of database.draft.videos) {
        if (video.id === videoId) video.views += 1;
      }
      return database;
    });
  }

  async addGuestbookMessage(input: {
    authorName: string;
    authorLocation?: string;
    message: string;
  }): Promise<GuestbookMessage> {
    const item: GuestbookMessage = {
      id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName: input.authorName.trim(),
      authorLocation: input.authorLocation?.trim() || undefined,
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    await this.mutateDatabase((database) => {
      database.guestbook.unshift(item);
      return database;
    });
    return item;
  }

  async updateGuestbookStatus(id: string, status: GuestbookStatus): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      guestbook: database.guestbook.map((item) => (item.id === id ? { ...item, status } : item)),
    }));
  }

  async deleteGuestbookMessage(id: string): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      guestbook: database.guestbook.filter((item) => item.id !== id),
    }));
  }

  async addMediaAsset(asset: MediaAsset): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      mediaLibrary: [asset, ...database.mediaLibrary],
    }));
  }

  async deleteMediaAsset(id: string): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      mediaLibrary: database.mediaLibrary.filter((item) => item.id !== id),
    }));
  }

  async addCustomQr(item: CustomQrItem): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      customQrs: [item, ...database.customQrs],
    }));
  }

  async deleteCustomQr(id: string): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      customQrs: database.customQrs.filter((item) => item.id !== id),
    }));
  }

  async resetAnalytics(): Promise<FullSiteDatabase> {
    return this.mutateDatabase((database) => ({
      ...database,
      analytics: {
        totalVisits: 0,
        totalSocialClicks: 0,
        totalVideoViews: 0,
        dailyStats: [{ date: new Date().toISOString().slice(0, 10), visits: 0, clicks: 0 }],
      },
    }));
  }

  async importFullDatabase(bundle: FullSiteDatabase): Promise<FullSiteDatabase> {
    await this.saveDatabase(bundle);
    return bundle;
  }
}

export const siteRepository: SiteDataRepository = new NeonSiteRepository();
