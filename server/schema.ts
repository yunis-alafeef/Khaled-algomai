import { boolean, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, varchar } from 'drizzle-orm/pg-core';
import type { FullSiteDatabase } from '../src/types/site.ts';

export const siteState = pgTable('site_state', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  payload: jsonb('payload').$type<FullSiteDatabase>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const siteAdminAuth = pgTable('site_admin_auth', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  salt: text('salt'),
  passwordHash: text('password_hash'),
  sessionSecret: text('session_secret').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const communityComments = pgTable('community_comments', {
  id: text('id').primaryKey(),
  contentType: text('content_type').notNull(),
  contentId: text('content_id').notNull(),
  parentId: text('parent_id'),
  authorName: varchar('author_name', { length: 80 }).notNull(),
  avatarUrl: text('avatar_url'),
  body: varchar('body', { length: 1000 }).notNull(),
  status: text('status').notNull().default('pending'),
  isPinned: boolean('is_pinned').notNull().default(false),
  reportCount: integer('report_count').notNull().default(0),
  visitorHash: text('visitor_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index('community_comments_feed_idx').on(table.contentType, table.contentId, table.status, table.isPinned, table.createdAt),
  index('community_comments_parent_idx').on(table.parentId, table.createdAt),
  index('community_comments_moderation_idx').on(table.status, table.createdAt),
]);

export const communityLikes = pgTable('community_likes', {
  contentType: text('content_type').notNull(),
  contentId: text('content_id').notNull(),
  visitorHash: text('visitor_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ name: 'community_likes_pk', columns: [table.contentType, table.contentId, table.visitorHash] }),
]);

export const communityBans = pgTable('community_bans', {
  visitorHash: text('visitor_hash').primaryKey(),
  reason: varchar('reason', { length: 200 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  createdBy: text('created_by').notNull(),
  banId: text('ban_id').notNull(),
}, (table) => [
  uniqueIndex('community_bans_ban_id_idx').on(table.banId),
]);

export const communityRateLimits = pgTable('community_rate_limits', {
  identityHash: text('identity_hash').notNull(),
  action: text('action').notNull(),
  windowStartedAt: timestamp('window_started_at', { withTimezone: true }).notNull(),
  requestCount: integer('request_count').notNull().default(0),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  primaryKey({ name: 'community_rate_limits_pk', columns: [table.identityHash, table.action] }),
  index('community_rate_limits_updated_idx').on(table.updatedAt),
]);
