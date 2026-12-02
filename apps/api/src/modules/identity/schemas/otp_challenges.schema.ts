import {
  pgTable,
  uuid,
  text,
  timestamp,
  pgEnum,
  integer,
} from 'drizzle-orm/pg-core';

export const PurposeEnum = pgEnum('otp_purpose', ['AUTH', 'CHANGE_PHONE']);

export const OtpChallengeSchema = pgTable('otp_challenges', {
  id: uuid('id').defaultRandom().primaryKey(),
  phoneE164: text('phone_e164').notNull(),
  codeHash: text('code_hash').notNull(),
  purpose: PurposeEnum('purpose').notNull().default('AUTH'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  attempts: integer('attempts').default(0).notNull(),
  consumedAt: timestamp('consumed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export type OtpChallenge = typeof OtpChallengeSchema.$inferSelect;
export type NewOtpChallenge = typeof OtpChallengeSchema.$inferInsert;
