import { pgTable, text, uuid, pgEnum, timestamp } from 'drizzle-orm/pg-core';
import { UsersSchema } from './users.schema.js';

export const DeviseStatusEnum = pgEnum('device_status', [
  'PENDING',
  'ACTIVE',
  'REVOKED',
  'TERMINATED',
]);

export const DeviceSchema = pgTable('devices', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersSchema.id, { onDelete: 'cascade' }),
  deviceName: text('device_name').notNull(),
  platform: text('platform').notNull(),
  deviceType: text('device_type').notNull(),
  appVersion: text('app_version').notNull(),
  identityKeyFingerprint: text('identity_key_fingerprint').notNull(),
  status: DeviseStatusEnum('status').notNull().default('PENDING'),
  connectedAt: timestamp('connected_at', { withTimezone: true }).notNull(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Device = typeof DeviceSchema.$inferSelect;
export type NewDevice = typeof DeviceSchema.$inferInsert;
