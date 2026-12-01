import { AppShell } from '@/components/vettedstack/app-shell'
import { JobsView } from '@/components/vettedstack/jobs-view'

export default function JobsPage() {
  return <AppShell active="/jobs"><JobsView /></AppShell>
}
