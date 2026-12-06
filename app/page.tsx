import { AppShell } from '@/components/vettedstack/app-shell'
import { OnboardingView } from '@/components/vettedstack/onboarding-view'
import { getOnboardingProfile } from '@/lib/onboarding-profile'

export default async function HomePage() {
  const profile = await getOnboardingProfile()
  const initialProfile = profile ? {
    resumeFilename: profile.resumeFilename,
    githubUsername: profile.githubUsername,
    roles: profile.roles,
    loves: profile.loves,
    dislikes: profile.dislikes,
    workStyle: profile.workStyle,
    companySize: profile.companySize,
  } : null

  return <AppShell active="/"><OnboardingView initialProfile={initialProfile} /></AppShell>
}
