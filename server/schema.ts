import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core';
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
