import 'dotenv/config';
import express, { type ErrorRequestHandler, type RequestHandler } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import heicConvert from 'heic-convert';
import { del, put } from '@vercel/blob';
import type { CustomQrItem, FullSiteDatabase, GuestbookStatus, MediaAsset, SiteContentBundle } from './src/types/site.ts';
import {
  extractBearerToken,
  getAuthStatus,
  initializeAdminAuth,
  issueAdminToken,
  requireAdmin,
  setupInitialAdminPassword,
  updateAdminPassword,
  verifyAdminPassword,
  verifyAdminToken,
  getOrCreateCommunityVisitorId,
} from './server/auth.ts';
import {
  CommunityError,
  createCommunityBan,
  createPublicComment,
  deleteAdminCommunityComment,
  deleteCommunityBan,
  getAdminCommunitySnapshot,
  getRecentCommunityActivity,
  getCommunityFeed,
  replyAsAdmin,
  reportCommunityComment,
  toggleCommunityLike,
  updateAdminCommunityComment,
} from './server/community.ts';
import { siteRepository } from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const IS_VERCEL_RUNTIME = process.env.VERCEL === '1';
const RUNTIME_STORAGE_DIR = IS_VERCEL_RUNTIME ? '/tmp/khaled-algomai' : process.cwd();
const UPLOADS_DIR = path.resolve(RUNTIME_STORAGE_DIR, 'uploads');
const PUBLIC_ASSETS_DIR = path.resolve('public', 'assets', 'aistudio');
const HEIC_CACHE_DIR = path.resolve(RUNTIME_STORAGE_DIR, 'data', 'heic-cache');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(HEIC_CACHE_DIR, { recursive: true });

function asyncRoute(handler: RequestHandler): RequestHandler {
  return (req, res, next) => {
    void Promise.resolve(handler(req, res, next)).catch(next);
  };
}

const ALLOWED_MIME: Record<string, { ext: string; type: 'image' | 'video' }> = {
  'image/jpeg': { ext: 'jpg', type: 'image' },
  'image/jpg': { ext: 'jpg', type: 'image' },
  'image/png': { ext: 'png', type: 'image' },
  'image/webp': { ext: 'webp', type: 'image' },
  'image/svg+xml': { ext: 'svg', type: 'image' },
  'image/heic': { ext: 'jpg', type: 'image' },
  'image/heif': { ext: 'jpg', type: 'image' },
  'video/mp4': { ext: 'mp4', type: 'video' },
  'video/webm': { ext: 'webm', type: 'video' },
};

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  await Promise.all([siteRepository.initialize(), initializeAdminAuth()]);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (process.env.NODE_ENV === 'production') {
      res.setHeader('Strict-Transport-Security', 'max-age=63072000');
    }
    next();
  });

  app.use(express.json({ limit: '18mb' }));
  app.use(IS_VERCEL_RUNTIME ? '/api/uploads' : '/uploads', express.static(UPLOADS_DIR));

  // Transparently decode .HEIC/.heic local assets to JPEG with disk cache so all browsers render them
  app.get('/assets/aistudio/:filename', async (req, res, next) => {
    const rawName = path.basename(req.params.filename || '');
    if (!/\.(heic|heif)$/i.test(rawName)) {
      next();
      return;
    }
    const sourcePath = path.resolve(PUBLIC_ASSETS_DIR, rawName);
    if (!sourcePath.startsWith(PUBLIC_ASSETS_DIR + path.sep) || !fs.existsSync(sourcePath)) {
      next();
      return;
    }
    const cachePath = path.resolve(HEIC_CACHE_DIR, `${rawName}.jpg`);
    if (!cachePath.startsWith(HEIC_CACHE_DIR + path.sep)) {
      next();
      return;
    }
    try {
      let jpegBuffer: Buffer;
      if (fs.existsSync(cachePath)) {
        jpegBuffer = fs.readFileSync(cachePath);
      } else {
        const inputBuffer = fs.readFileSync(sourcePath);
        jpegBuffer = await heicConvert({ buffer: inputBuffer, format: 'JPEG', quality: 0.92 });
        fs.writeFileSync(cachePath, jpegBuffer);
      }
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(jpegBuffer);
    } catch {
      next();
    }
  });

  // Health Check
  app.get('/api/health', asyncRoute(async (_req, res) => {
    await siteRepository.getDatabase();
    res.json({ ok: true, database: 'connected' });
  }));

  // Public Site Endpoint (returns published state, or draft if ?preview=draft with valid admin token)
  app.get('/api/site', asyncRoute(async (req, res) => {
    const db = await siteRepository.getDatabase();
    const wantsDraft = req.query.preview === 'draft';
    const isAdmin = wantsDraft && verifyAdminToken(extractBearerToken(req));
    const content = isAdmin ? db.draft : db.published;
    const approvedGuestbook = db.guestbook.filter((g) => g.status === 'approved');
    res.json({
      content,
      guestbook: approvedGuestbook,
      analyticsSummary: {
        totalVisits: db.analytics.totalVisits,
      },
      isDraftPreview: isAdmin,
    });
  }));

  // Public community endpoints for published articles and videos
  app.get('/api/community/:contentType/:contentId', asyncRoute(async (req, res) => {
    const visitorId = getOrCreateCommunityVisitorId(req, res);
    const feed = await getCommunityFeed(req.params.contentType, req.params.contentId, visitorId);
    res.json(feed);
  }));

  app.post('/api/community/:contentType/:contentId/comments', asyncRoute(async (req, res) => {
    const visitorId = getOrCreateCommunityVisitorId(req, res);
    const result = await createPublicComment({
      contentType: req.params.contentType,
      contentId: req.params.contentId,
      visitorId,
      clientIp: req.ip || req.socket.remoteAddress || 'unknown',
      authorName: req.body?.authorName,
      body: req.body?.body,
      parentId: req.body?.parentId,
      honeypot: req.body?.website,
    });
    res.status(201).json(result);
  }));

  app.post('/api/community/:contentType/:contentId/like', asyncRoute(async (req, res) => {
    const visitorId = getOrCreateCommunityVisitorId(req, res);
    const result = await toggleCommunityLike({
      contentType: req.params.contentType,
      contentId: req.params.contentId,
      visitorId,
      clientIp: req.ip || req.socket.remoteAddress || 'unknown',
    });
    res.json(result);
  }));

  app.post('/api/community/comments/:id/report', asyncRoute(async (req, res) => {
    const result = await reportCommunityComment({
      id: req.params.id,
      clientIp: req.ip || req.socket.remoteAddress || 'unknown',
    });
    res.json(result);
  }));

  // Admin community moderation and notifications
  app.get('/api/admin/community/notifications', requireAdmin, asyncRoute(async (_req, res) => {
    const [community, activity, database] = await Promise.all([
      getAdminCommunitySnapshot(),
      getRecentCommunityActivity(),
      siteRepository.getDatabase(),
    ]);
    const pendingMessages = database.guestbook.filter((message) => message.status === 'pending').length;
    res.json({
      pendingComments: community.counts.pending,
      reportedComments: community.counts.reported,
      pendingMessages,
      ...activity,
      total: community.counts.pending + community.counts.reported + pendingMessages + activity.newComments + activity.newReplies,
    });
  }));

  app.get('/api/admin/community', requireAdmin, asyncRoute(async (req, res) => {
    const search = typeof req.query.search === 'string' ? req.query.search : '';
    res.json(await getAdminCommunitySnapshot(search));
  }));

  app.post('/api/admin/community/:id/ban', requireAdmin, asyncRoute(async (req, res) => {
    const ban = await createCommunityBan(req.params.id, req.body?.reason);
    res.status(201).json(ban);
  }));

  app.delete('/api/admin/community/bans/:banId', requireAdmin, asyncRoute(async (req, res) => {
    res.json(await deleteCommunityBan(req.params.banId));
  }));

  app.post('/api/admin/community/:id/reply', requireAdmin, asyncRoute(async (req, res) => {
    const reply = await replyAsAdmin(req.params.id, req.body?.body);
    res.status(201).json(reply);
  }));

  app.patch('/api/admin/community/:id', requireAdmin, asyncRoute(async (req, res) => {
    const updated = await updateAdminCommunityComment(req.params.id, {
      status: req.body?.status,
      isPinned: req.body?.isPinned,
    });
    res.json(updated);
  }));

  app.delete('/api/admin/community/:id', requireAdmin, asyncRoute(async (req, res) => {
    res.json(await deleteAdminCommunityComment(req.params.id));
  }));

  // Analytics Endpoints
  app.post('/api/analytics/visit', asyncRoute(async (_req, res) => {
    await siteRepository.recordVisit();
    res.json({ ok: true });
  }));

  app.post('/api/analytics/click', asyncRoute(async (req, res) => {
    const socialId = typeof req.body?.socialId === 'string' ? req.body.socialId : '';
    if (socialId) {
      await siteRepository.recordSocialClick(socialId);
    }
    res.json({ ok: true });
  }));

  app.post('/api/analytics/video-view', asyncRoute(async (req, res) => {
    const videoId = typeof req.body?.videoId === 'string' ? req.body.videoId : '';
    if (videoId) {
      await siteRepository.recordVideoView(videoId);
    }
    res.json({ ok: true });
  }));

  // Public Guestbook Submission (always starts as pending moderation)
  app.post('/api/guestbook', asyncRoute(async (req, res) => {
    const authorName = typeof req.body?.authorName === 'string' ? req.body.authorName.trim() : '';
    const authorLocation = typeof req.body?.authorLocation === 'string' ? req.body.authorLocation.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (authorName.length < 2 || authorName.length > 80) {
      res.status(400).json({ error: 'يرجى كتابة الاسم بشكل صحيح (من 2 إلى 80 حرفاً).' });
      return;
    }
    if (message.length < 5 || message.length > 800) {
      res.status(400).json({ error: 'يجب أن تتراوح الرسالة بين 5 و 800 حرف.' });
      return;
    }

    const db = await siteRepository.getDatabase();
    if (!db.published.settings.enableGuestbook) {
      res.status(403).json({ error: 'سجل الزوار متوقف حالياً.' });
      return;
    }

    const created = await siteRepository.addGuestbookMessage({ authorName, authorLocation, message });
    res.status(201).json({
      ok: true,
      message: created,
      notice: 'تم استلام رسالتك بنجاح، وستظهر للعامة بعد مراجعة خالد وموافقته عليها.',
    });
  }));

  // Admin Auth Endpoints
  app.get('/api/admin/auth/status', asyncRoute(async (req, res) => {
    const status = await getAuthStatus();
    const authenticated = verifyAdminToken(extractBearerToken(req));
    res.json({ ...status, authenticated });
  }));

  app.post('/api/admin/auth/setup', asyncRoute(async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = await setupInitialAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = issueAdminToken();
    res.status(201).json({ token });
  }));

  app.post('/api/admin/auth/login', asyncRoute(async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const status = await getAuthStatus();
    if (status.requiresSetup) {
      res.status(409).json({ error: 'يرجى إعداد كلمة مرور الإدارة أولاً.' });
      return;
    }
    if (!(await verifyAdminPassword(password))) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  }));

  app.post('/api/admin/auth/change-password', requireAdmin, asyncRoute(async (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const result = await updateAdminPassword(currentPassword, newPassword);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  }));

  // Protected Admin Data Endpoints
  app.get('/api/admin/db', requireAdmin, asyncRoute(async (_req, res) => {
    res.json(await siteRepository.getDatabase());
  }));

  app.put('/api/admin/draft', requireAdmin, asyncRoute(async (req, res) => {
    const partial = req.body as Partial<SiteContentBundle>;
    if (!partial || typeof partial !== 'object') {
      res.status(400).json({ error: 'بيانات التحديث غير صالحة.' });
      return;
    }
    const updated = await siteRepository.updateDraft(partial);
    res.json(updated);
  }));

  app.post('/api/admin/publish', requireAdmin, asyncRoute(async (_req, res) => {
    const updated = await siteRepository.publishDraft();
    res.json(updated);
  }));

  app.post('/api/admin/discard-draft', requireAdmin, asyncRoute(async (_req, res) => {
    const updated = await siteRepository.discardDraft();
    res.json(updated);
  }));

  // Media Upload (Base64 payload inside JSON for zero external multipart dependency)
  app.post('/api/admin/upload', requireAdmin, asyncRoute(async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const fileName = typeof req.body?.name === 'string' ? req.body.name.trim() : 'ملف مرفوع';
    const folder = typeof req.body?.folder === 'string' ? req.body.folder.trim() : 'مرفوعات';

    const match = /^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'صيغة الملف غير مدعومة.' });
      return;
    }
    const mime = match[1].toLowerCase();
    const base64Data = match[2];
    const allowed = ALLOWED_MIME[mime];
    if (!allowed) {
      res.status(400).json({ error: 'نوع الملف غير مسموح به. الصيغ المدعومة: JPG, PNG, WebP, SVG, HEIC, MP4, WebM.' });
      return;
    }

    let buffer: Buffer = Buffer.from(base64Data, 'base64');
    if (buffer.byteLength > 12 * 1024 * 1024) {
      res.status(400).json({ error: 'حجم الملف يتجاوز الحد الأقصى (12 ميجابايت).' });
      return;
    }

    let contentType = mime;
    if (mime === 'image/heic' || mime === 'image/heif') {
      try {
        buffer = await heicConvert({ buffer, format: 'JPEG', quality: 0.92 });
        contentType = 'image/jpeg';
      } catch {
        res.status(400).json({ error: 'تعذر معالجة صورة HEIC.' });
        return;
      }
    }

    const safeFileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${allowed.ext}`;
    const blob = await put(
      `khaled-algomai/profile-media/${safeFileName}`,
      new Blob([new Uint8Array(buffer)], { type: contentType }),
      { access: 'public', contentType },
    );
    const asset: MediaAsset = {
      id: `med-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name: fileName.slice(0, 120) || safeFileName,
      url: blob.url,
      type: allowed.type,
      sizeBytes: buffer.byteLength,
      createdAt: new Date().toISOString(),
      folder: folder || 'مرفوعات',
    };

    try {
      const db = await siteRepository.addMediaAsset(asset);
      res.status(201).json({ asset, db });
    } catch (error) {
      await del(blob.url).catch(() => undefined);
      throw error;
    }
  }));

  app.delete('/api/admin/media/:id', requireAdmin, asyncRoute(async (req, res) => {
    const id = req.params.id;
    const dbBefore = await siteRepository.getDatabase();
    const target = dbBefore.mediaLibrary.find((m) => m.id === id);
    if (target) {
      let managedBlobUrl = false;
      try {
        const parsedUrl = new URL(target.url);
        managedBlobUrl =
          parsedUrl.protocol === 'https:' &&
          parsedUrl.hostname.endsWith('.public.blob.vercel-storage.com') &&
          parsedUrl.pathname.startsWith('/khaled-algomai/profile-media/');
      } catch {
        managedBlobUrl = false;
      }

      if (managedBlobUrl) {
        await del(target.url);
      } else if (/^\/(?:api\/)?uploads\//.test(target.url)) {
        const filePart = path.basename(target.url);
        const resolvedTarget = path.resolve(UPLOADS_DIR, filePart);
        if (resolvedTarget.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedTarget)) {
          fs.unlinkSync(resolvedTarget);
        }
      }
    }
    const db = await siteRepository.deleteMediaAsset(id);
    res.json(db);
  }));

  // Guestbook Moderation
  app.patch('/api/admin/guestbook/:id', requireAdmin, asyncRoute(async (req, res) => {
    const status = req.body?.status as GuestbookStatus;
    if (!['pending', 'approved', 'archived'].includes(status)) {
      res.status(400).json({ error: 'حالة غير صالحة.' });
      return;
    }
    const db = await siteRepository.updateGuestbookStatus(req.params.id, status);
    res.json(db);
  }));

  app.delete('/api/admin/guestbook/:id', requireAdmin, asyncRoute(async (req, res) => {
    const db = await siteRepository.deleteGuestbookMessage(req.params.id);
    res.json(db);
  }));

  // Custom QR Studio Items
  app.post('/api/admin/qrs', requireAdmin, asyncRoute(async (req, res) => {
    const item = req.body as CustomQrItem;
    if (!item?.label || !item?.targetUrl) {
      res.status(400).json({ error: 'العنوان والرابط مطلوبان.' });
      return;
    }
    const created: CustomQrItem = {
      id: `qr-${Date.now()}`,
      label: item.label.trim(),
      targetUrl: item.targetUrl.trim(),
      foregroundColor: item.foregroundColor || '#141414',
      backgroundColor: item.backgroundColor || '#FAF8F4',
      createdAt: new Date().toISOString(),
    };
    const db = await siteRepository.addCustomQr(created);
    res.status(201).json(db);
  }));

  app.delete('/api/admin/qrs/:id', requireAdmin, asyncRoute(async (req, res) => {
    const db = await siteRepository.deleteCustomQr(req.params.id);
    res.json(db);
  }));

  // Analytics Reset & Full Backup Import
  app.post('/api/admin/analytics/reset', requireAdmin, asyncRoute(async (_req, res) => {
    res.json(await siteRepository.resetAnalytics());
  }));

  app.post('/api/admin/import', requireAdmin, asyncRoute(async (req, res) => {
    const payload = req.body as FullSiteDatabase;
    if (!payload?.published?.profile || !payload?.draft?.profile) {
      res.status(400).json({ error: 'ملف النسخة الاحتياطية غير صالح.' });
      return;
    }
    const db = await siteRepository.importFullDatabase(payload);
    res.json(db);
  }));

  // Vercel serves the Vite build as static output and routes /api requests here.
  if (!IS_VERCEL_RUNTIME) {
    if (process.env.NODE_ENV !== 'production') {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distDir = path.resolve('dist');
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  } else {
    app.use('/api', (_req, res) => res.status(404).json({ error: 'المسار غير موجود.' }));
  }

  const apiErrorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    console.error('Request failed:', error instanceof Error ? error.message : 'Unknown error');
    if (error instanceof CommunityError) {
      if (error.statusCode === 429) res.setHeader('Retry-After', '60');
      res.status(error.statusCode).json({ error: error.message });
      return;
    }
    res.status(500).json({ error: 'تعذر تنفيذ العملية حالياً.' });
  };
  app.use(apiErrorHandler);
  return app;
}

export const appPromise = createApp();
const isDirectExecution = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (!IS_VERCEL_RUNTIME && isDirectExecution) {
  void appPromise
    .then((app) => {
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`Khaled Al-Jumai platform running on http://0.0.0.0:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}
