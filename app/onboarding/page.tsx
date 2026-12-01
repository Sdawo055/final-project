import { AppShell } from '@/components/vettedstack/app-shell'
import { OnboardingView } from '@/components/vettedstack/onboarding-view'
import { getOnboardingProfile } from '@/lib/onboarding-profile'

export default async function OnboardingPage() {
  const initialProfile = await getOnboardingProfile()

  return <AppShell active="/onboarding"><OnboardingView initialProfile={initialProfile} /></AppShell>
}
