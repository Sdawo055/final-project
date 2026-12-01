import { AppShell } from '@/components/vettedstack/app-shell'
import { ApplyView } from '@/components/vettedstack/apply-view'

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ jobId?: string }> }) {
  const { jobId } = await searchParams
  return <AppShell active="/apply"><ApplyView jobId={jobId} /></AppShell>
}
