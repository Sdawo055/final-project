import { AppShell } from '@/components/vettedstack/app-shell'
import { SprintView } from '@/components/vettedstack/sprint-view'

export default async function SprintPage({ searchParams }: { searchParams: Promise<{ jobId?: string }> }) {
  const { jobId } = await searchParams
  return <AppShell active="/sprint"><SprintView jobId={jobId ?? 'linear'} /></AppShell>
}
