import { pgTable, text, timestamp, uuid, pgEnum } from 'drizzle-orm/pg-core';

export const accountStatusEnum = pgEnum('account_status', [
  'PENDING',
  'ACTIVE',
  'SUSPENDED',
  'DELETED',
]);

export const UsersSchema = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  phoneE164: text('phone_e164').notNull().unique(),
  username: text('username').notNull().unique(),
  displayName: text('display_name').notNull(),
  status: accountStatusEnum('status').default('PENDING').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .$onUpdate(() => new Date())
    .notNull()
    .defaultNow(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export type Identity = typeof UsersSchema.$inferSelect;
export type NewIdentity = typeof UsersSchema.$inferInsert;
