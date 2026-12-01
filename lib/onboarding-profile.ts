import 'server-only'
import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { onboardingProfiles } from '@/lib/db/schema'
import { getOnboardingSessionId } from '@/lib/onboarding-session'

export async function getOnboardingProfile() {
  const userId = await getOnboardingSessionId()

  if (!userId) {
    return null
  }

  const db = getDb()
  const [profile] = await db
    .select({ answers: onboardingProfiles.answers })
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)

  return profile?.answers ?? null
}
