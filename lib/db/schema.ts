import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { OnboardingAnswers } from '@/lib/onboarding-types'

export const onboardingProfiles = pgTable('onboarding_profiles', {
  userId: text('user_id').primaryKey(),
  answers: jsonb('answers').$type<OnboardingAnswers>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'date' }).notNull().defaultNow(),
})
