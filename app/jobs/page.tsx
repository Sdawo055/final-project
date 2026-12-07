import { AppShell } from '@/components/vettedstack/app-shell'
import { JobsView } from '@/components/vettedstack/jobs-view'
import { buildJobDevelopmentPlan } from '@/lib/job-development'
import { getOnboardingProfile } from '@/lib/onboarding-profile'
import { jobs } from '@/lib/vettedstack-data'

export default async function JobsPage() {
  const profile = await getOnboardingProfile()
  const completedSteps = new Set(profile?.completedImprovementSteps ?? [])
  const plans = Object.fromEntries(jobs.map((job) => {
    const plan = buildJobDevelopmentPlan(job, profile)
    const visibleStepIds = new Set([...plan.required, ...plan.optional].map((step) => step.id))
    return [job.id, {
      ...plan,
      completedStepIds: [...completedSteps].filter((stepId) => visibleStepIds.has(stepId)),
    }]
  }))

  return <AppShell active="/jobs"><JobsView plans={plans} initialLocation={profile?.jobSearchLocation ?? null} /></AppShell>
}
