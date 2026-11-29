import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import heicConvert from 'heic-convert';
import type { CustomQrItem, FullSiteDatabase, GuestbookStatus, MediaAsset, SiteContentBundle } from './src/types/site.ts';
import {
  extractBearerToken,
  getAuthStatus,
  issueAdminToken,
  requireAdmin,
  setupInitialAdminPassword,
  updateAdminPassword,
  verifyAdminPassword,
  verifyAdminToken,
} from './server/auth.ts';
import { siteRepository } from './server/store.ts';

const PORT = Number(process.env.PORT || 3000);
const UPLOADS_DIR = path.resolve('uploads');
const PUBLIC_ASSETS_DIR = path.resolve('public', 'assets', 'aistudio');
const HEIC_CACHE_DIR = path.resolve('data', 'heic-cache');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
if (!fs.existsSync(HEIC_CACHE_DIR)) {
  fs.mkdirSync(HEIC_CACHE_DIR, { recursive: true });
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

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '16mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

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
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public Site Endpoint (returns published state, or draft if ?preview=draft with valid admin token)
  app.get('/api/site', (req, res) => {
    const db = siteRepository.getDatabase();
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
  });

  // Analytics Endpoints
  app.post('/api/analytics/visit', (_req, res) => {
    siteRepository.recordVisit();
    res.json({ ok: true });
  });

  app.post('/api/analytics/click', (req, res) => {
    const socialId = typeof req.body?.socialId === 'string' ? req.body.socialId : '';
    if (socialId) {
      siteRepository.recordSocialClick(socialId);
    }
    res.json({ ok: true });
  });

  app.post('/api/analytics/video-view', (req, res) => {
    const videoId = typeof req.body?.videoId === 'string' ? req.body.videoId : '';
    if (videoId) {
      siteRepository.recordVideoView(videoId);
    }
    res.json({ ok: true });
  });

  // Public Guestbook Submission (always starts as pending moderation)
  app.post('/api/guestbook', (req, res) => {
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

    const db = siteRepository.getDatabase();
    if (!db.published.settings.enableGuestbook) {
      res.status(403).json({ error: 'سجل الزوار متوقف حالياً.' });
      return;
    }

    const created = siteRepository.addGuestbookMessage({ authorName, authorLocation, message });
    res.status(201).json({
      ok: true,
      message: created,
      notice: 'تم استلام رسالتك بنجاح، وستظهر للعامة بعد مراجعة خالد وموافقته عليها.',
    });
  });

  // Admin Auth Endpoints
  app.get('/api/admin/auth/status', (req, res) => {
    const status = getAuthStatus();
    const authenticated = verifyAdminToken(extractBearerToken(req));
    res.json({ ...status, authenticated });
  });

  app.post('/api/admin/auth/setup', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const result = setupInitialAdminPassword(password);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const token = issueAdminToken();
    res.status(201).json({ token });
  });

  app.post('/api/admin/auth/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const status = getAuthStatus();
    if (status.requiresSetup) {
      res.status(409).json({ error: 'يرجى إعداد كلمة مرور الإدارة أولاً.' });
      return;
    }
    if (!verifyAdminPassword(password)) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }
    const token = issueAdminToken();
    res.json({ token });
  });

  app.post('/api/admin/auth/change-password', requireAdmin, (req, res) => {
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    const result = updateAdminPassword(currentPassword, newPassword);
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  });

  // Protected Admin Data Endpoints
  app.get('/api/admin/db', requireAdmin, (_req, res) => {
    res.json(siteRepository.getDatabase());
  });

  app.put('/api/admin/draft', requireAdmin, (req, res) => {
    const partial = req.body as Partial<SiteContentBundle>;
    if (!partial || typeof partial !== 'object') {
      res.status(400).json({ error: 'بيانات التحديث غير صالحة.' });
      return;
    }
    const updated = siteRepository.updateDraft(partial);
    res.json(updated);
  });

  app.post('/api/admin/publish', requireAdmin, (_req, res) => {
    const updated = siteRepository.publishDraft();
    res.json(updated);
  });

  app.post('/api/admin/discard-draft', requireAdmin, (_req, res) => {
    const updated = siteRepository.discardDraft();
    res.json(updated);
  });

  // Media Upload (Base64 payload inside JSON for zero external multipart dependency)
  app.post('/api/admin/upload', requireAdmin, async (req, res) => {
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

    if (mime === 'image/heic' || mime === 'image/heif') {
      try {
        buffer = await heicConvert({ buffer, format: 'JPEG', quality: 0.92 });
      } catch {
        res.status(400).json({ error: 'تعذر معالجة صورة HEIC.' });
        return;
      }
    }

    const safeFileName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${allowed.ext}`;
    const resolvedTarget = path.resolve(UPLOADS_DIR, safeFileName);
    if (!resolvedTarget.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'مسار غير صالح.' });
      return;
    }

    fs.writeFileSync(resolvedTarget, buffer);

    const asset: MediaAsset = {
      id: `med-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      name: fileName.slice(0, 120) || safeFileName,
      url: `/uploads/${safeFileName}`,
      type: allowed.type,
      sizeBytes: buffer.byteLength,
      createdAt: new Date().toISOString(),
      folder: folder || 'مرفوعات',
    };

    const db = siteRepository.addMediaAsset(asset);
    res.status(201).json({ asset, db });
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const dbBefore = siteRepository.getDatabase();
    const target = dbBefore.mediaLibrary.find((m) => m.id === id);
    if (target && target.url.startsWith('/uploads/')) {
      const filePart = path.basename(target.url);
      const resolvedTarget = path.resolve(UPLOADS_DIR, filePart);
      if (resolvedTarget.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedTarget)) {
        fs.unlinkSync(resolvedTarget);
      }
    }
    const db = siteRepository.deleteMediaAsset(id);
    res.json(db);
  });

  // Guestbook Moderation
  app.patch('/api/admin/guestbook/:id', requireAdmin, (req, res) => {
    const status = req.body?.status as GuestbookStatus;
    if (!['pending', 'approved', 'archived'].includes(status)) {
      res.status(400).json({ error: 'حالة غير صالحة.' });
      return;
    }
    const db = siteRepository.updateGuestbookStatus(req.params.id, status);
    res.json(db);
  });

  app.delete('/api/admin/guestbook/:id', requireAdmin, (req, res) => {
    const db = siteRepository.deleteGuestbookMessage(req.params.id);
    res.json(db);
  });

  // Custom QR Studio Items
  app.post('/api/admin/qrs', requireAdmin, (req, res) => {
    const item = req.body as CustomQrItem;
    if (!item?.label || !item?.targetUrl) {
      res.status(400).json({ error: 'العنوان والرابط مطلوبان.' });
      return;
    }
    const db = siteRepository.getDatabase();
    const created: CustomQrItem = {
      id: `qr-${Date.now()}`,
      label: item.label.trim(),
      targetUrl: item.targetUrl.trim(),
      foregroundColor: item.foregroundColor || '#141414',
      backgroundColor: item.backgroundColor || '#FAF8F4',
      createdAt: new Date().toISOString(),
    };
    db.customQrs.unshift(created);
    siteRepository.saveDatabase(db);
    res.status(201).json(db);
  });

  app.delete('/api/admin/qrs/:id', requireAdmin, (req, res) => {
    const db = siteRepository.getDatabase();
    db.customQrs = db.customQrs.filter((q) => q.id !== req.params.id);
    siteRepository.saveDatabase(db);
    res.json(db);
  });

  // Analytics Reset & Full Backup Import
  app.post('/api/admin/analytics/reset', requireAdmin, (_req, res) => {
    res.json(siteRepository.resetAnalytics());
  });

  app.post('/api/admin/import', requireAdmin, (req, res) => {
    const payload = req.body as FullSiteDatabase;
    if (!payload?.published?.profile || !payload?.draft?.profile) {
      res.status(400).json({ error: 'ملف النسخة الاحتياطية غير صالح.' });
      return;
    }
    const db = siteRepository.importFullDatabase(payload);
    res.json(db);
  });

  // Vite / Static Asset Integration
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khaled Al-Jumai platform running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
