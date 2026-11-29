import fs from 'node:fs';
import path from 'node:path';
import type {
  FullSiteDatabase,
  GuestbookMessage,
  GuestbookStatus,
  MediaAsset,
  SiteContentBundle,
} from '../src/types/site.ts';
import { createInitialDatabase } from './defaultData.ts';

const DATA_DIR = path.resolve('data');
const DB_FILE = path.join(DATA_DIR, 'site-db.json');

export interface SiteDataRepository {
  getDatabase(): FullSiteDatabase;
  saveDatabase(db: FullSiteDatabase): void;
  getPublished(): SiteContentBundle;
  getDraft(): SiteContentBundle;
  updateDraft(partial: Partial<SiteContentBundle>): FullSiteDatabase;
  publishDraft(): FullSiteDatabase;
  discardDraft(): FullSiteDatabase;
  recordVisit(): void;
  recordSocialClick(socialId: string): void;
  recordVideoView(videoId: string): void;
  addGuestbookMessage(input: { authorName: string; authorLocation?: string; message: string }): GuestbookMessage;
  updateGuestbookStatus(id: string, status: GuestbookStatus): FullSiteDatabase;
  deleteGuestbookMessage(id: string): FullSiteDatabase;
  addMediaAsset(asset: MediaAsset): FullSiteDatabase;
  deleteMediaAsset(id: string): FullSiteDatabase;
  resetAnalytics(): FullSiteDatabase;
  importFullDatabase(bundle: FullSiteDatabase): FullSiteDatabase;
}

class JsonFileRepository implements SiteDataRepository {
  private ensureReady(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    }
  }

  getDatabase(): FullSiteDatabase {
    this.ensureReady();
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(raw) as FullSiteDatabase;
    } catch {
      const fallback = createInitialDatabase();
      this.saveDatabase(fallback);
      return fallback;
    }
  }

  saveDatabase(db: FullSiteDatabase): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  }

  getPublished(): SiteContentBundle {
    return this.getDatabase().published;
  }

  getDraft(): SiteContentBundle {
    return this.getDatabase().draft;
  }

  updateDraft(partial: Partial<SiteContentBundle>): FullSiteDatabase {
    const db = this.getDatabase();
    db.draft = {
      ...db.draft,
      ...partial,
    };
    db.hasUnpublishedDraft = true;
    this.saveDatabase(db);
    return db;
  }

  publishDraft(): FullSiteDatabase {
    const db = this.getDatabase();
    db.published = JSON.parse(JSON.stringify(db.draft)) as SiteContentBundle;
    db.hasUnpublishedDraft = false;
    db.lastPublishedAt = new Date().toISOString();
    this.saveDatabase(db);
    return db;
  }

  discardDraft(): FullSiteDatabase {
    const db = this.getDatabase();
    db.draft = JSON.parse(JSON.stringify(db.published)) as SiteContentBundle;
    db.hasUnpublishedDraft = false;
    this.saveDatabase(db);
    return db;
  }

  recordVisit(): void {
    const db = this.getDatabase();
    db.analytics.totalVisits += 1;
    const today = new Date().toISOString().slice(0, 10);
    const existing = db.analytics.dailyStats.find((s) => s.date === today);
    if (existing) {
      existing.visits += 1;
    } else {
      db.analytics.dailyStats.push({ date: today, visits: 1, clicks: 0 });
      if (db.analytics.dailyStats.length > 14) {
        db.analytics.dailyStats = db.analytics.dailyStats.slice(-14);
      }
    }
    this.saveDatabase(db);
  }

  recordSocialClick(socialId: string): void {
    const db = this.getDatabase();
    db.analytics.totalSocialClicks += 1;
    const today = new Date().toISOString().slice(0, 10);
    const existing = db.analytics.dailyStats.find((s) => s.date === today);
    if (existing) {
      existing.clicks += 1;
    } else {
      db.analytics.dailyStats.push({ date: today, visits: 0, clicks: 1 });
    }
    for (const acc of db.published.socialAccounts) {
      if (acc.id === socialId) acc.clicks += 1;
    }
    for (const acc of db.draft.socialAccounts) {
      if (acc.id === socialId) acc.clicks += 1;
    }
    this.saveDatabase(db);
  }

  recordVideoView(videoId: string): void {
    const db = this.getDatabase();
    db.analytics.totalVideoViews += 1;
    for (const vid of db.published.videos) {
      if (vid.id === videoId) vid.views += 1;
    }
    for (const vid of db.draft.videos) {
      if (vid.id === videoId) vid.views += 1;
    }
    this.saveDatabase(db);
  }

  addGuestbookMessage(input: { authorName: string; authorLocation?: string; message: string }): GuestbookMessage {
    const db = this.getDatabase();
    const item: GuestbookMessage = {
      id: `gb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      authorName: input.authorName.trim(),
      authorLocation: input.authorLocation?.trim() || undefined,
      message: input.message.trim(),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    db.guestbook.unshift(item);
    this.saveDatabase(db);
    return item;
  }

  updateGuestbookStatus(id: string, status: GuestbookStatus): FullSiteDatabase {
    const db = this.getDatabase();
    db.guestbook = db.guestbook.map((item) => (item.id === id ? { ...item, status } : item));
    this.saveDatabase(db);
    return db;
  }

  deleteGuestbookMessage(id: string): FullSiteDatabase {
    const db = this.getDatabase();
    db.guestbook = db.guestbook.filter((item) => item.id !== id);
    this.saveDatabase(db);
    return db;
  }

  addMediaAsset(asset: MediaAsset): FullSiteDatabase {
    const db = this.getDatabase();
    db.mediaLibrary.unshift(asset);
    this.saveDatabase(db);
    return db;
  }

  deleteMediaAsset(id: string): FullSiteDatabase {
    const db = this.getDatabase();
    db.mediaLibrary = db.mediaLibrary.filter((m) => m.id !== id);
    this.saveDatabase(db);
    return db;
  }

  resetAnalytics(): FullSiteDatabase {
    const db = this.getDatabase();
    db.analytics = {
      totalVisits: 0,
      totalSocialClicks: 0,
      totalVideoViews: 0,
      dailyStats: [{ date: new Date().toISOString().slice(0, 10), visits: 0, clicks: 0 }],
    };
    this.saveDatabase(db);
    return db;
  }

  importFullDatabase(bundle: FullSiteDatabase): FullSiteDatabase {
    this.saveDatabase(bundle);
    return bundle;
  }
}

export const siteRepository: SiteDataRepository = new JsonFileRepository();
