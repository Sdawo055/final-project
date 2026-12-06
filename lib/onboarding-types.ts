import type { JobSearchLocation } from '@/lib/job-location'

export type OnboardingAnswers = {
  resumeFilename: string
  githubUsername: string
  roles: string[]
  loves: string[]
  dislikes: string[]
  workStyle?: string
  companySize?: string
  resumeText?: string
  resumeSkills?: string[]
  completedImprovementSteps?: string[]
  jobSearchLocation?: JobSearchLocation
}
