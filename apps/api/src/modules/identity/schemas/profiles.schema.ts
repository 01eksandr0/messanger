import { jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { UsersSchema } from './users.schema.js';

export const ProfileSchema = pgTable('profiles', {
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersSchema.id, { onDelete: 'cascade' })
    .primaryKey(),
  bio: text('bio'),
  birthday: timestamp('birthday', { withTimezone: true }),
  locationText: text('location_text'),
  externalLinks: jsonb('external_links'),
  additionalContacts: jsonb('additional_contacts'),
  activeAvatarAssetId: uuid('active_avatar_asset_id'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .$onUpdate(() => new Date())
    .notNull()
    .defaultNow(),
});

export type Profile = typeof ProfileSchema.$inferSelect;
export type NewProfile = typeof ProfileSchema.$inferInsert;
