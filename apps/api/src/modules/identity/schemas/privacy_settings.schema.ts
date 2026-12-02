import { pgTable, uuid, boolean, timestamp } from 'drizzle-orm/pg-core';
import { UsersSchema } from './users.schema.js';

export const PrivacySettingsSchema = pgTable('privacy_settings', {
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersSchema.id, { onDelete: 'cascade' })
    .primaryKey(),
  phoneVisibility: boolean('phone_visibility').notNull().default(true),
  phoneDiscovery: boolean('phone_discovery').notNull().default(true),
  photoVisibility: boolean('photo_visibility').notNull().default(true),
  lastSeenVisibility: boolean('last_seen_visibility').notNull().default(true),
  onlineVisibility: boolean('online_visibility').notNull().default(true),
  bioVisibility: boolean('bio_visibility').notNull().default(true),
  birthdayVisibility: boolean('birthday_visibility').notNull().default(true),
  groupInvitePolicy: boolean('group_invite_policy').notNull().default(true),
  dmPolicy: boolean('dm_policy').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .$onUpdate(() => new Date())
    .notNull()
    .defaultNow(),
});

export type PrivacySettings = typeof PrivacySettingsSchema.$inferSelect;
export type NewPrivacySettings = typeof PrivacySettingsSchema.$inferInsert;
