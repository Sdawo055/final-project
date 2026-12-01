import { AppShell } from '@/components/vettedstack/app-shell'
import { OnboardingView } from '@/components/vettedstack/onboarding-view'
import { getOnboardingProfile } from '@/lib/onboarding-profile'

export default async function HomePage() {
  const initialProfile = await getOnboardingProfile()
  return <AppShell active="/"><OnboardingView initialProfile={initialProfile} /></AppShell>
}
