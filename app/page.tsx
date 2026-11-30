import { AppShell } from '@/components/vettedstack/app-shell'
import { JobsView } from '@/components/vettedstack/jobs-view'

export default function Page() {
  return <AppShell active="/jobs"><JobsView /></AppShell>
}
