import 'server-only'
import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { onboardingProfiles } from '@/lib/db/schema'
import { getOnboardingSessionId } from '@/lib/onboarding-session'
import { extractResumeSkills } from '@/lib/job-development'
import type { OnboardingAnswers } from '@/lib/onboarding-types'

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

export async function saveUploadedResume(filename: string, text: string) {
  const userId = await getOnboardingSessionId(true)
  if (!userId) throw new Error('Could not create a profile session.')

  const db = getDb()
  const [stored] = await db
    .select({ answers: onboardingProfiles.answers })
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)
  const previous = stored?.answers ?? {
    resumeFilename: '',
    githubUsername: '',
    roles: [],
    loves: [],
    dislikes: [],
    workStyle: 'Remote',
    companySize: 'Mid-size',
  }
  const answers: OnboardingAnswers = {
    ...previous,
    resumeFilename: filename,
    resumeText: text,
    resumeSkills: extractResumeSkills(text),
    completedImprovementSteps: [],
  }

  await db
    .insert(onboardingProfiles)
    .values({ userId, answers })
    .onConflictDoUpdate({
      target: onboardingProfiles.userId,
      set: { answers, updatedAt: new Date() },
    })

  return answers.resumeSkills ?? []
}
