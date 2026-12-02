import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { UsersSchema } from './users.schema.js';
import { DeviceSchema } from './devices.schema.js';

export const SessionSchema = pgTable('sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersSchema.id, { onDelete: 'cascade' }),
  deviceId: uuid('device_id')
    .notNull()
    .references(() => DeviceSchema.id, { onDelete: 'cascade' }),
  refreshTokenHash: text('refresh_token_hash').notNull(),
  ipAddress: text('ip_address').notNull(),
  userAgent: text('user_agent').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
});

export type Session = typeof SessionSchema.$inferSelect;
export type NewSession = typeof SessionSchema.$inferInsert;
