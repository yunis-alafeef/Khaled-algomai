import crypto from 'node:crypto';
import { and, desc, eq, gte, ilike, inArray, isNotNull, isNull, ne, sql } from 'drizzle-orm';
import { db } from './db.ts';
import { communityBans, communityComments, communityLikes, communityRateLimits } from './schema.ts';
import { siteRepository } from './store.ts';
import type {
  AdminCommunitySnapshot,
  CommunityBan,
  CommunityComment,
  CommunityCommentStatus,
  CommunityContentType,
  CommunityFeed,
} from '../src/types/site.ts';

export class CommunityError extends Error {
  constructor(message: string, public readonly statusCode: number) {
    super(message);
    this.name = 'CommunityError';
  }
}

function hash(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function asCommunityComment(row: typeof communityComments.$inferSelect): CommunityComment {
  return {
    id: row.id,
    contentType: row.contentType as CommunityContentType,
    contentId: row.contentId,
    parentId: row.parentId || undefined,
    authorName: row.authorName,
    avatarUrl: row.avatarUrl || undefined,
    body: row.body,
    status: row.status as CommunityCommentStatus,
    isPinned: row.isPinned,
    reportCount: row.reportCount,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function asCommunityBan(row: typeof communityBans.$inferSelect): CommunityBan {
  return {
    banId: row.banId,
    reason: row.reason,
    createdAt: row.createdAt.toISOString(),
    createdBy: row.createdBy,
  };
}

function parseContentType(value: string): CommunityContentType {
  if (value !== 'video' && value !== 'article') {
    throw new CommunityError('نوع المحتوى غير صالح.', 400);
  }
  return value;
}

async function assertPublishedContent(contentType: CommunityContentType, contentId: string): Promise<void> {
  const database = await siteRepository.getDatabase();
  const exists = contentType === 'video'
    ? database.published.videos.some((video) => video.id === contentId)
    : database.published.blogPosts.some((post) => post.id === contentId && post.published);
  if (!exists) throw new CommunityError('المحتوى غير متاح للتفاعل.', 404);
}

function normalizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  const normalized = value
    .normalize('NFC')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
  return Array.from(normalized).slice(0, maxLength).join('');
}

async function enforceRateLimit(
  clientIp: string,
  action: 'comment' | 'like' | 'report',
  maximum: number,
  windowMs: number,
): Promise<void> {
  const now = new Date();
  const resetBefore = new Date(now.getTime() - windowMs);
  const identityHash = hash(clientIp || 'unknown');
  const [result] = await db
    .insert(communityRateLimits)
    .values({ identityHash, action, windowStartedAt: now, requestCount: 1, updatedAt: now })
    .onConflictDoUpdate({
      target: [communityRateLimits.identityHash, communityRateLimits.action],
      set: {
        windowStartedAt: sql`case when ${communityRateLimits.windowStartedAt} <= ${resetBefore} then ${now} else ${communityRateLimits.windowStartedAt} end`,
        requestCount: sql`case when ${communityRateLimits.windowStartedAt} <= ${resetBefore} then 1 else ${communityRateLimits.requestCount} + 1 end`,
        updatedAt: now,
      },
    })
    .returning({ requestCount: communityRateLimits.requestCount });

  if ((result?.requestCount ?? maximum + 1) > maximum) {
    throw new CommunityError('تم تجاوز عدد المحاولات المسموح. يرجى المحاولة لاحقاً.', 429);
  }
}

export async function getCommunityFeed(
  rawContentType: string,
  contentId: string,
  visitorId: string,
): Promise<CommunityFeed> {
  const contentType = parseContentType(rawContentType);
  const normalizedId = normalizeText(contentId, 120);
  if (!normalizedId) throw new CommunityError('معرّف المحتوى غير صالح.', 400);
  await assertPublishedContent(contentType, normalizedId);

  const visitorHash = hash(visitorId);
  const [comments, [likeSummary], [currentLike]] = await Promise.all([
    db
      .select()
      .from(communityComments)
      .where(and(
        eq(communityComments.contentType, contentType),
        eq(communityComments.contentId, normalizedId),
        eq(communityComments.status, 'approved'),
      ))
      .orderBy(desc(communityComments.isPinned), desc(communityComments.createdAt))
      .limit(250),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(communityLikes)
      .where(and(eq(communityLikes.contentType, contentType), eq(communityLikes.contentId, normalizedId))),
    db
      .select({ visitorHash: communityLikes.visitorHash })
      .from(communityLikes)
      .where(and(
        eq(communityLikes.contentType, contentType),
        eq(communityLikes.contentId, normalizedId),
        eq(communityLikes.visitorHash, visitorHash),
      ))
      .limit(1),
  ]);

  return {
    comments: comments.map(asCommunityComment),
    likeCount: Number(likeSummary?.count || 0),
    liked: Boolean(currentLike),
  };
}

export async function createPublicComment(input: {
  contentType: string;
  contentId: string;
  visitorId: string;
  clientIp: string;
  authorName: unknown;
  body: unknown;
  parentId?: unknown;
  honeypot?: unknown;
}): Promise<{ status: 'pending' | 'approved'; notice: string }> {
  const contentType = parseContentType(input.contentType);
  const contentId = normalizeText(input.contentId, 120);
  const authorName = normalizeText(input.authorName, 80);
  const body = normalizeText(input.body, 1000);

  if (input.honeypot) return { status: 'pending', notice: 'تم استلام تعليقك.' };
  if (!contentId) throw new CommunityError('المحتوى غير صالح.', 400);
  if (authorName.length < 2) throw new CommunityError('يرجى كتابة اسم لا يقل عن حرفين.', 400);
  if (body.length < 3) throw new CommunityError('اكتب تعليقاً من ثلاثة أحرف على الأقل.', 400);
  if ((body.match(/https?:\/\//gi) || []).length > 2 || /(.)\1{18,}/u.test(body)) {
    throw new CommunityError('تعذر قبول التعليق بصيغته الحالية.', 400);
  }

  await enforceRateLimit(input.clientIp, 'comment', 5, 15 * 60 * 1000);
  await assertPublishedContent(contentType, contentId);

  const visitorHash = hash(input.visitorId);
  const [activeBan] = await db
    .select({ banId: communityBans.banId })
    .from(communityBans)
    .where(eq(communityBans.visitorHash, visitorHash))
    .limit(1);
  if (activeBan) throw new CommunityError('تم تقييد إمكانية التعليق لهذا الزائر.', 403);

  const duplicateSince = new Date(Date.now() - 10 * 60 * 1000);
  const [duplicate] = await db
    .select({ id: communityComments.id })
    .from(communityComments)
    .where(and(
      eq(communityComments.visitorHash, visitorHash),
      eq(communityComments.contentType, contentType),
      eq(communityComments.contentId, contentId),
      eq(communityComments.body, body),
      gte(communityComments.createdAt, duplicateSince),
    ))
    .limit(1);
  if (duplicate) throw new CommunityError('يبدو أن هذا التعليق أُرسل مسبقاً.', 409);

  let parentId: string | null = null;
  if (typeof input.parentId === 'string' && input.parentId.trim()) {
    parentId = normalizeText(input.parentId, 120);
    const [parent] = await db
      .select({ id: communityComments.id })
      .from(communityComments)
      .where(and(
        eq(communityComments.id, parentId),
        eq(communityComments.contentType, contentType),
        eq(communityComments.contentId, contentId),
        eq(communityComments.status, 'approved'),
      ))
      .limit(1);
    if (!parent) throw new CommunityError('لا يمكن الرد على هذا التعليق.', 404);
  }

  const database = await siteRepository.getDatabase();
  const status = database.published.settings.commentsRequireApproval === false ? 'approved' : 'pending';
  const now = new Date();
  await db.insert(communityComments).values({
    id: `cmt-${crypto.randomUUID()}`,
    contentType,
    contentId,
    parentId,
    authorName,
    avatarUrl: null,
    body,
    status,
    isPinned: false,
    reportCount: 0,
    visitorHash,
    createdAt: now,
    updatedAt: now,
  });

  return {
    status,
    notice: status === 'approved'
      ? 'نُشر تعليقك بنجاح.'
      : 'وصل تعليقك، وسيظهر بعد مراجعته.',
  };
}

export async function toggleCommunityLike(input: {
  contentType: string;
  contentId: string;
  visitorId: string;
  clientIp: string;
}): Promise<{ liked: boolean; likeCount: number }> {
  const contentType = parseContentType(input.contentType);
  const contentId = normalizeText(input.contentId, 120);
  if (!contentId) throw new CommunityError('المحتوى غير صالح.', 400);
  await enforceRateLimit(input.clientIp, 'like', 40, 60 * 1000);
  await assertPublishedContent(contentType, contentId);

  const visitorHash = hash(input.visitorId);
  const conditions = and(
    eq(communityLikes.contentType, contentType),
    eq(communityLikes.contentId, contentId),
    eq(communityLikes.visitorHash, visitorHash),
  );
  const [inserted] = await db
    .insert(communityLikes)
    .values({ contentType, contentId, visitorHash })
    .onConflictDoNothing()
    .returning({ visitorHash: communityLikes.visitorHash });

  let liked = Boolean(inserted);
  if (!inserted) {
    await db.delete(communityLikes).where(conditions);
    liked = false;
  }

  const [summary] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(communityLikes)
    .where(and(eq(communityLikes.contentType, contentType), eq(communityLikes.contentId, contentId)));

  return { liked, likeCount: Number(summary?.count || 0) };
}

export async function reportCommunityComment(input: {
  id: string;
  clientIp: string;
}): Promise<{ ok: true }> {
  await enforceRateLimit(input.clientIp, 'report', 6, 60 * 60 * 1000);
  const [reported] = await db
    .update(communityComments)
    .set({ reportCount: sql`${communityComments.reportCount} + 1`, updatedAt: new Date() })
    .where(and(eq(communityComments.id, input.id), eq(communityComments.status, 'approved')))
    .returning({ id: communityComments.id });

  if (!reported) throw new CommunityError('التعليق غير متاح للإبلاغ.', 404);
  return { ok: true };
}

export async function getRecentCommunityActivity(): Promise<{ newComments: number; newReplies: number }> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const adminHash = hash('site-admin');
  const [comments, replies] = await Promise.all([
    db.select({ count: sql<number>`count(*)::int` })
      .from(communityComments)
      .where(and(
        eq(communityComments.status, 'approved'),
        isNull(communityComments.parentId),
        gte(communityComments.createdAt, since),
        ne(communityComments.visitorHash, adminHash),
      )),
    db.select({ count: sql<number>`count(*)::int` })
      .from(communityComments)
      .where(and(
        eq(communityComments.status, 'approved'),
        isNotNull(communityComments.parentId),
        gte(communityComments.createdAt, since),
        ne(communityComments.visitorHash, adminHash),
      )),
  ]);
  return { newComments: Number(comments[0]?.count || 0), newReplies: Number(replies[0]?.count || 0) };
}

export async function createCommunityBan(commentId: string, rawReason: unknown): Promise<CommunityBan> {
  const normalizedId = normalizeText(commentId, 120);
  const reason = normalizeText(rawReason, 200);
  if (!normalizedId) throw new CommunityError('معرّف التعليق غير صالح.', 400);
  if (reason.length < 3) throw new CommunityError('اكتب سبباً لا يقل عن ثلاثة أحرف.', 400);

  const [comment] = await db
    .select({ visitorHash: communityComments.visitorHash })
    .from(communityComments)
    .where(eq(communityComments.id, normalizedId))
    .limit(1);
  if (!comment) throw new CommunityError('التعليق غير موجود.', 404);
  if (comment.visitorHash === hash('site-admin')) {
    throw new CommunityError('لا يمكن حظر حساب إدارة الموقع.', 400);
  }

  const now = new Date();
  const [ban] = await db
    .insert(communityBans)
    .values({
      visitorHash: comment.visitorHash,
      reason,
      createdAt: now,
      createdBy: 'site-admin',
      banId: crypto.randomUUID(),
    })
    .onConflictDoUpdate({
      target: communityBans.visitorHash,
      set: { reason, createdAt: now, createdBy: 'site-admin' },
    })
    .returning();

  if (!ban) throw new CommunityError('تعذر حفظ الحظر.', 500);
  return asCommunityBan(ban);
}

export async function deleteCommunityBan(banId: string): Promise<{ deleted: number }> {
  const normalizedId = normalizeText(banId, 80);
  if (!normalizedId) throw new CommunityError('معرّف الحظر غير صالح.', 400);

  const deleted = await db
    .delete(communityBans)
    .where(eq(communityBans.banId, normalizedId))
    .returning({ banId: communityBans.banId });
  if (deleted.length === 0) throw new CommunityError('الحظر غير موجود.', 404);
  return { deleted: deleted.length };
}

export async function getAdminCommunitySnapshot(searchTerm = ''): Promise<AdminCommunitySnapshot> {
  const query = normalizeText(searchTerm, 100);
  const rows = await db
    .select()
    .from(communityComments)
    .where(query
      ? ilike(communityComments.authorName, `%${query.replace(/[%_\\]/g, '\\$&')}%`)
      : undefined)
    .orderBy(desc(communityComments.createdAt))
    .limit(500);

  const [statusCounts, [reportedCount], bans] = await Promise.all([
    db
      .select({ status: communityComments.status, count: sql<number>`count(*)::int` })
      .from(communityComments)
      .groupBy(communityComments.status),
    db
      .select({ count: sql<number>`count(*)::int` })
      .from(communityComments)
      .where(gte(communityComments.reportCount, 1)),
    db.select().from(communityBans).orderBy(desc(communityBans.createdAt)),
  ]);

  const counts: AdminCommunitySnapshot['counts'] = { pending: 0, reported: Number(reportedCount?.count || 0), approved: 0, hidden: 0 };
  for (const row of statusCounts) {
    if (row.status === 'pending' || row.status === 'approved' || row.status === 'hidden') {
      counts[row.status] = Number(row.count);
    }
  }

  const bannedVisitors = new Set(bans.map((ban) => ban.visitorHash));
  return {
    comments: rows.map((row) => ({ ...asCommunityComment(row), isBanned: bannedVisitors.has(row.visitorHash) })),
    bans: bans.map(asCommunityBan),
    counts,
  };
}

export async function replyAsAdmin(parentId: string, rawBody: unknown): Promise<CommunityComment> {
  const body = normalizeText(rawBody, 1000);
  if (body.length < 3) throw new CommunityError('اكتب رداً من ثلاثة أحرف على الأقل.', 400);

  const [parent] = await db
    .select()
    .from(communityComments)
    .where(eq(communityComments.id, parentId))
    .limit(1);
  if (!parent || parent.status === 'hidden') throw new CommunityError('التعليق غير متاح للرد.', 404);

  const database = await siteRepository.getDatabase();
  const now = new Date();
  const [created] = await db
    .insert(communityComments)
    .values({
      id: `cmt-${crypto.randomUUID()}`,
      contentType: parent.contentType,
      contentId: parent.contentId,
      parentId: parent.id,
      authorName: database.published.profile.nameAr,
      avatarUrl: database.published.profile.portraitUrl || null,
      body,
      status: 'approved',
      isPinned: false,
      reportCount: 0,
      visitorHash: hash('site-admin'),
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (parent.status !== 'approved' || parent.reportCount > 0) {
    await db
      .update(communityComments)
      .set({ status: 'approved', reportCount: 0, updatedAt: now })
      .where(eq(communityComments.id, parent.id));
  }

  return asCommunityComment(created);
}

export async function updateAdminCommunityComment(
  id: string,
  patch: { status?: unknown; isPinned?: unknown },
): Promise<CommunityComment> {
  const update: Partial<typeof communityComments.$inferInsert> = { updatedAt: new Date() };
  if (patch.status !== undefined) {
    if (!['pending', 'approved', 'hidden', 'reported'].includes(String(patch.status))) {
      throw new CommunityError('حالة التعليق غير صالحة.', 400);
    }
    update.status = String(patch.status);
    if (patch.status === 'approved') update.reportCount = 0;
  }
  if (patch.isPinned !== undefined) {
    if (typeof patch.isPinned !== 'boolean') throw new CommunityError('قيمة التثبيت غير صالحة.', 400);
    update.isPinned = patch.isPinned;
  }

  const [updated] = await db
    .update(communityComments)
    .set(update)
    .where(eq(communityComments.id, id))
    .returning();
  if (!updated) throw new CommunityError('التعليق غير موجود.', 404);
  return asCommunityComment(updated);
}

export async function deleteAdminCommunityComment(id: string): Promise<{ deleted: number }> {
  const [existing] = await db
    .select({ id: communityComments.id })
    .from(communityComments)
    .where(eq(communityComments.id, id))
    .limit(1);
  if (!existing) throw new CommunityError('التعليق غير موجود.', 404);

  const allComments = await db.select({ id: communityComments.id, parentId: communityComments.parentId }).from(communityComments);
  const descendants = new Set([id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const comment of allComments) {
      if (comment.parentId && descendants.has(comment.parentId) && !descendants.has(comment.id)) {
        descendants.add(comment.id);
        changed = true;
      }
    }
  }

  const deleted = await db
    .delete(communityComments)
    .where(inArray(communityComments.id, [...descendants]))
    .returning({ id: communityComments.id });
  return { deleted: deleted.length };
}

export function visitorFingerprint(visitorId: string): string {
  return hash(visitorId);
}
