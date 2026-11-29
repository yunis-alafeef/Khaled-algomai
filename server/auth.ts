import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

const DATA_DIR = path.resolve('data');
const AUTH_FILE = path.join(DATA_DIR, 'admin-auth.json');

interface StoredAuthRecord {
  salt: string;
  hash: string;
  updatedAt: string;
}

// Ephemeral fallback secret if SESSION_SECRET is not provided in environment
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readStoredAuth(): StoredAuthRecord | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as StoredAuthRecord;
    if (parsed && parsed.salt && parsed.hash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(password: string): void {
  ensureDataDir();
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  const record: StoredAuthRecord = {
    salt,
    hash,
    updatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
}

export function getAuthStatus(): {
  hasEnvPassword: boolean;
  hasClaimedPassword: boolean;
  requiresSetup: boolean;
} {
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  const hasEnvPassword = envPass.length > 0;
  const hasClaimedPassword = readStoredAuth() !== null;
  return {
    hasEnvPassword,
    hasClaimedPassword,
    requiresSetup: !hasEnvPassword && !hasClaimedPassword,
  };
}

export function setupInitialAdminPassword(password: string): { ok: boolean; error?: string } {
  const status = getAuthStatus();
  if (!status.requiresSetup) {
    return { ok: false, error: 'تم إعداد كلمة مرور الإدارة مسبقاً.' };
  }
  if (!password || password.trim().length < 6) {
    return { ok: false, error: 'يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.' };
  }
  writeStoredAuth(password.trim());
  return { ok: true };
}

export function updateAdminPassword(currentPassword: string, newPassword: string): { ok: boolean; error?: string } {
  if ((process.env.ADMIN_PASSWORD || '').trim().length > 0) {
    return {
      ok: false,
      error: 'كلمة المرور مُدارة حالياً عبر متغير البيئة ADMIN_PASSWORD.',
    };
  }
  if (!verifyAdminPassword(currentPassword)) {
    return { ok: false, error: 'كلمة المرور الحالية غير صحيحة.' };
  }
  if (!newPassword || newPassword.trim().length < 6) {
    return { ok: false, error: 'كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.' };
  }
  writeStoredAuth(newPassword.trim());
  return { ok: true };
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate) return false;
  const envPass = (process.env.ADMIN_PASSWORD || '').trim();
  if (envPass.length > 0) {
    const a = Buffer.from(candidate);
    const b = Buffer.from(envPass);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const stored = readStoredAuth();
  if (!stored) return false;
  const derived = crypto.scryptSync(candidate, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function issueAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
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
