'use server'

import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { onboardingProfiles } from '@/lib/db/schema'
import type { OnboardingAnswers } from '@/lib/onboarding-types'
import { getOnboardingSessionId } from '@/lib/onboarding-session'
import { buildJobDevelopmentPlan } from '@/lib/job-development'
import { dislikeOptions, jobs, roleOptions, techOptions } from '@/lib/vettedstack-data'
import { parseJobSearchLocation } from '@/lib/job-location'

function readOptions(value: unknown, options: string[]) {
  if (!Array.isArray(value)) {
    return []
  }

  return [...new Set(value.filter((item): item is string => typeof item === 'string' && options.includes(item)))]
}

function parseAnswers(value: unknown): OnboardingAnswers | null {
  if (typeof value !== 'object' || value === null) {
    return null
  }

  const input = value as Record<string, unknown>
  const resumeFilename = typeof input.resumeFilename === 'string'
    ? input.resumeFilename.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 255)
    : ''
  const githubUsername = typeof input.githubUsername === 'string' ? input.githubUsername.trim().slice(0, 39) : ''

  if (githubUsername && !/^[a-zA-Z0-9-]{1,39}$/.test(githubUsername)) {
    return null
  }

  const workStyleOptions = ['Remote', 'Hybrid', 'On-site']
  const companySizeOptions = ['Startup', 'Mid-size', 'Enterprise']

  return {
    resumeFilename,
    githubUsername,
    roles: readOptions(input.roles, roleOptions),
    loves: readOptions(input.loves, techOptions),
    dislikes: readOptions(input.dislikes, dislikeOptions),
    workStyle: typeof input.workStyle === 'string' && workStyleOptions.includes(input.workStyle) ? input.workStyle : 'Remote',
    companySize: typeof input.companySize === 'string' && companySizeOptions.includes(input.companySize) ? input.companySize : 'Mid-size',
  }
}

function emptyAnswers(): OnboardingAnswers {
  return { resumeFilename: '', githubUsername: '', roles: [], loves: [], dislikes: [], workStyle: 'Remote', companySize: 'Mid-size' }
}

function sameSelection(left: string[] = [], right: string[] = []) {
  return left.length === right.length && left.every((value, index) => value === right[index])
}

async function upsertAnswers(userId: string, answers: OnboardingAnswers) {
  const db = getDb()
  await db
    .insert(onboardingProfiles)
    .values({ userId, answers })
    .onConflictDoUpdate({
      target: onboardingProfiles.userId,
      set: { answers, updatedAt: new Date() },
    })
}

export async function saveJobSearchLocation(input: unknown) {
  const location = parseJobSearchLocation(input)
  if (!location) {
    throw new Error('Enter a city, region, country, or postal code before saving this search area.')
  }

  const userId = await getOnboardingSessionId(true)
  if (!userId) throw new Error('Could not create a profile session.')

  const db = getDb()
  const [stored] = await db
    .select({ answers: onboardingProfiles.answers })
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)

  const answers = { ...(stored?.answers ?? emptyAnswers()), jobSearchLocation: location }
  await upsertAnswers(userId, answers)
  revalidatePath('/jobs')
  return location
}

export async function saveOnboardingProfile(input: unknown) {
  const answers = parseAnswers(input)
  if (!answers) {
    throw new Error('The onboarding answers were invalid. Please review them and try again.')
  }

  const userId = await getOnboardingSessionId(true)
  if (!userId) throw new Error('Could not create a profile session.')

  const db = getDb()
  const [stored] = await db
    .select({ answers: onboardingProfiles.answers })
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)
  const previous = stored?.answers
  const resumeUnchanged = answers.resumeFilename === (previous?.resumeFilename ?? '')
  const profileChanged = !resumeUnchanged
    || !sameSelection(answers.roles, previous?.roles)
    || !sameSelection(answers.loves, previous?.loves)
  const updatedAnswers: OnboardingAnswers = {
    ...answers,
    ...(answers.resumeFilename && resumeUnchanged
      ? { resumeText: previous?.resumeText, resumeSkills: previous?.resumeSkills ?? [] }
      : {}),
    completedImprovementSteps: profileChanged ? [] : previous?.completedImprovementSteps ?? [],
    jobSearchLocation: previous?.jobSearchLocation,
  }

  await upsertAnswers(userId, updatedAnswers)
}

export async function setImprovementStep(jobId: string, stepId: string, completed: boolean) {
  if (typeof jobId !== 'string' || typeof stepId !== 'string' || typeof completed !== 'boolean') {
    throw new Error('That progress update was invalid.')
  }

  const job = jobs.find((item) => item.id === jobId)
  if (!job || stepId.length > 180) throw new Error('That development step could not be found.')

  const userId = await getOnboardingSessionId(true)
  if (!userId) throw new Error('Could not create a profile session.')

  const db = getDb()
  const [stored] = await db
    .select({ answers: onboardingProfiles.answers })
    .from(onboardingProfiles)
    .where(eq(onboardingProfiles.userId, userId))
    .limit(1)
  const previous = stored?.answers ?? emptyAnswers()
  const plan = buildJobDevelopmentPlan(job, previous)
  const knownSteps = [...plan.required, ...plan.optional]
  if (!knownSteps.some((step) => step.id === stepId)) {
    throw new Error('That development step is no longer part of your profile plan. Refresh and try again.')
  }

  const completedSteps = new Set(previous.completedImprovementSteps ?? [])
  if (completed) completedSteps.add(stepId)
  else completedSteps.delete(stepId)

  await upsertAnswers(userId, { ...previous, completedImprovementSteps: [...completedSteps] })
}
