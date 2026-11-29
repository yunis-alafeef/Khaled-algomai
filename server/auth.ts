import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { and, eq, isNull } from 'drizzle-orm';
import type { NextFunction, Request, Response } from 'express';
import { db, SITE_OWNER_ID } from './db.ts';
import { siteAdminAuth } from './schema.ts';

const AUTH_ROW_ID = 'primary';
const LEGACY_AUTH_FILE = path.resolve('data', 'admin-auth.json');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;
let sessionSecret = '';

interface LegacyAuthRecord {
  salt: string;
  hash: string;
}

function readLegacyAuth(): LegacyAuthRecord | null {
  try {
    if (!fs.existsSync(LEGACY_AUTH_FILE)) return null;
    const record = JSON.parse(fs.readFileSync(LEGACY_AUTH_FILE, 'utf-8')) as LegacyAuthRecord;
    return record?.salt && record?.hash ? record : null;
  } catch {
    return null;
  }
}

async function getStoredAuth() {
  const [record] = await db
    .select()
    .from(siteAdminAuth)
    .where(and(eq(siteAdminAuth.id, AUTH_ROW_ID), eq(siteAdminAuth.userId, SITE_OWNER_ID)))
    .limit(1);
  return record ?? null;
}

export async function initializeAdminAuth(): Promise<void> {
  await db
    .insert(siteAdminAuth)
    .values({
      id: AUTH_ROW_ID,
      userId: SITE_OWNER_ID,
      sessionSecret: crypto.randomBytes(32).toString('hex'),
    })
    .onConflictDoNothing();

  let record = await getStoredAuth();
  if (!record) throw new Error('Admin authentication has not been initialized.');

  if (!record.passwordHash) {
    const legacy = readLegacyAuth();
    if (legacy) {
      await db
        .update(siteAdminAuth)
        .set({ salt: legacy.salt, passwordHash: legacy.hash, updatedAt: new Date() })
        .where(
          and(
            eq(siteAdminAuth.id, AUTH_ROW_ID),
            eq(siteAdminAuth.userId, SITE_OWNER_ID),
            isNull(siteAdminAuth.passwordHash),
          ),
        );
      record = await getStoredAuth();
    }
  }

  if (!record) throw new Error('Admin authentication has not been initialized.');
  sessionSecret = process.env.SESSION_SECRET?.trim() || record.sessionSecret;
}

export async function getAuthStatus(): Promise<{
  hasEnvPassword: boolean;
  hasClaimedPassword: boolean;
  requiresSetup: boolean;
}> {
  const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
  const record = await getStoredAuth();
  const hasEnvPassword = envPassword.length > 0;
  const hasClaimedPassword = Boolean(record?.salt && record.passwordHash);
  return {
    hasEnvPassword,
    hasClaimedPassword,
    requiresSetup: !hasEnvPassword && !hasClaimedPassword,
  };
}

export async function setupInitialAdminPassword(password: string): Promise<{ ok: boolean; error?: string }> {
  const status = await getAuthStatus();
  if (!status.requiresSetup) {
    return { ok: false, error: 'تم إعداد كلمة مرور الإدارة مسبقاً.' };
  }
  if (!password || password.trim().length < 6) {
    return { ok: false, error: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(password.trim(), salt, 64).toString('hex');
  const result = await db
    .update(siteAdminAuth)
    .set({ salt, passwordHash, updatedAt: new Date() })
    .where(
      and(
        eq(siteAdminAuth.id, AUTH_ROW_ID),
        eq(siteAdminAuth.userId, SITE_OWNER_ID),
        isNull(siteAdminAuth.passwordHash),
      ),
    )
    .returning({ id: siteAdminAuth.id });

  return result.length > 0
    ? { ok: true }
    : { ok: false, error: 'تم إعداد كلمة مرور الإدارة مسبقاً.' };
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ ok: boolean; error?: string }> {
  if ((process.env.ADMIN_PASSWORD || '').trim().length > 0) {
    return {
      ok: false,
      error: 'كلمة المرور مُدارة حالياً عبر متغير البيئة ADMIN_PASSWORD.',
    };
  }
  if (!(await verifyAdminPassword(currentPassword))) {
    return { ok: false, error: 'كلمة المرور الحالية غير صحيحة.' };
  }
  if (!newPassword || newPassword.trim().length < 6) {
    return { ok: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = crypto.scryptSync(newPassword.trim(), salt, 64).toString('hex');
  await db
    .update(siteAdminAuth)
    .set({ salt, passwordHash, updatedAt: new Date() })
    .where(and(eq(siteAdminAuth.id, AUTH_ROW_ID), eq(siteAdminAuth.userId, SITE_OWNER_ID)));
  return { ok: true };
}

export async function verifyAdminPassword(candidate: string): Promise<boolean> {
  if (!candidate) return false;
  const envPassword = (process.env.ADMIN_PASSWORD || '').trim();
  if (envPassword.length > 0) {
    const candidateBuffer = Buffer.from(candidate);
    const expectedBuffer = Buffer.from(envPassword);
    if (candidateBuffer.length !== expectedBuffer.length) return false;
    return crypto.timingSafeEqual(candidateBuffer, expectedBuffer);
  }

  const record = await getStoredAuth();
  if (!record?.salt || !record.passwordHash) return false;
  const derived = crypto.scryptSync(candidate, record.salt, 64);
  const expected = Buffer.from(record.passwordHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function issueAdminToken(): string {
  if (!sessionSecret) throw new Error('Admin session signing secret has not been initialized.');
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const signature = crypto.createHmac('sha256', sessionSecret).update(payloadB64).digest('base64url');
  return `${payloadB64}.${signature}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token || !sessionSecret) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, signature] = parts;
  const expectedSignature = crypto.createHmac('sha256', sessionSecret).update(payloadB64).digest('base64url');
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (actualBuffer.length !== expectedBuffer.length || !crypto.timingSafeEqual(actualBuffer, expectedBuffer)) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      exp?: number;
    };
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice(7).trim();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifyAdminToken(token)) {
    res.status(401).json({ error: 'غير مصرح. يرجى تسجيل الدخول للوحة التحكم.' });
    return;
  }
  next();
}

const COMMUNITY_VISITOR_COOKIE = 'khaled_visitor';
const COMMUNITY_VISITOR_TTL_MS = 1000 * 60 * 60 * 24 * 365;

function verifyCommunityVisitorToken(token: string): string | null {
  if (!sessionSecret) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  const expected = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(signature);
  if (expectedBuffer.length !== actualBuffer.length || !crypto.timingSafeEqual(expectedBuffer, actualBuffer)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { id?: string; exp?: number };
    return typeof parsed.id === 'string' && typeof parsed.exp === 'number' && parsed.exp > Date.now()
      ? parsed.id
      : null;
  } catch {
    return null;
  }
}

export function getOrCreateCommunityVisitorId(req: Request, res: Response): string {
  const cookie = (req.headers.cookie || '').split(';').map((entry) => entry.trim()).find((entry) => entry.startsWith(`${COMMUNITY_VISITOR_COOKIE}=`));
  let token = '';
  if (cookie) {
    try {
      token = decodeURIComponent(cookie.slice(COMMUNITY_VISITOR_COOKIE.length + 1));
    } catch {
      token = '';
    }
  }
  const existingId = token.length <= 2048 && token ? verifyCommunityVisitorToken(token) : null;
  if (existingId) return existingId;

  const id = crypto.randomBytes(24).toString('base64url');
  const payload = Buffer.from(JSON.stringify({ id, exp: Date.now() + COMMUNITY_VISITOR_TTL_MS })).toString('base64url');
  const signature = crypto.createHmac('sha256', sessionSecret).update(payload).digest('base64url');
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.append(
    'Set-Cookie',
    `${COMMUNITY_VISITOR_COOKIE}=${payload}.${signature}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}`,
  );
  return id;
}
