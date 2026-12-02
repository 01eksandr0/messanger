import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { UsersSchema } from './users.schema.js';

export const UserSettingsSchema = pgTable('user_settings', {
  userId: uuid('user_id')
    .notNull()
    .references(() => UsersSchema.id, { onDelete: 'cascade' })
    .primaryKey(),
  languageCode: text('language_code').notNull().default('en'),
  theme: text('theme').notNull().default('light'),
  globalNotificationsEnabled: text('global_notifications_enabled')
    .notNull()
    .default('true'),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .$onUpdate(() => new Date())
    .notNull()
    .defaultNow(),
});
