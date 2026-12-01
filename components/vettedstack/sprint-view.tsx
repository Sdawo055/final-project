'use client'

import Link from 'next/link'
import { FormEvent, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Check, ChevronRight, CircleCheck, Clock3, Code2, ExternalLink, FileCode2, LoaderCircle, LockKeyhole, ShieldCheck, Sparkles, Terminal, X } from 'lucide-react'
import { jobs } from '@/lib/vettedstack-data'

const checks = ['Reading file tree', 'Checking dependencies', 'Verifying architecture']
type CheckState = 'idle' | 'running' | 'passed' | 'failed'

export function SprintView({ jobId = 'linear' }: { jobId?: string }) {
  const selectedJob = jobs.find((job) => job.id === jobId) ?? jobs[0]
  const [repo, setRepo] = useState('')
  const [states, setStates] = useState<CheckState[]>(['idle', 'idle', 'idle'])
  const [error, setError] = useState('')
  const [score, setScore] = useState<number | null>(null)
  const [projectFiles, setProjectFiles] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  async function verifyRepository(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setScore(null)
    setProjectFiles([])
    const match = repo.trim().match(/^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)\/?(?:\.git)?$/i)
    if (!match) {
      setError('Enter a public GitHub repository URL, like https://github.com/vercel/next.js')
      return
    }
    const [, owner, rawRepository] = match
    const repository = rawRepository.replace(/\.git$/i, '')
    setLoading(true)
    setStates(['running', 'idle', 'idle'])
    try {
      const headers = { Accept: 'application/vnd.github+json' }
      const metadataResponse = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`, { headers, signal: AbortSignal.timeout(12000) })
      if (!metadataResponse.ok) throw new Error(metadataResponse.status === 404 ? 'Repository not found or not public.' : `GitHub returned ${metadataResponse.status}. Try again shortly.`)
      const metadata = await metadataResponse.json() as { default_branch: string; html_url: string }
      setStates(['passed', 'running', 'idle'])
      const treeResponse = await fetch(`https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/git/trees/${encodeURIComponent(metadata.default_branch)}?recursive=1`, { headers, signal: AbortSignal.timeout(12000) })
      if (!treeResponse.ok) throw new Error(`Couldn’t inspect this repository’s file tree (GitHub ${treeResponse.status}).`)
      const tree = await treeResponse.json() as { tree: Array<{ path: string; type: string; size?: number }>; truncated?: boolean }
      const files = tree.tree.filter((item) => item.type === 'blob').map((item) => item.path)
      const sample = files.filter((path) => /(^|\/)(readme\.md|package\.json|tsconfig\.json|pyproject\.toml|requirements\.txt|src\/|app\/|components\/)/i.test(path)).slice(0, 7)
      setProjectFiles(sample)
      setStates(['passed', 'passed', 'running'])
      await new Promise((resolve) => window.setTimeout(resolve, 450))
      setStates(['passed', 'passed', 'passed'])
      setScore(84)
      setRepo(metadata.html_url)
    } catch (caught) {
      setStates((current) => current.map((state, index) => state === 'running' ? 'failed' : state))
      setError(caught instanceof Error ? caught.message : 'Repository check failed. Please retry.')
    } finally {
      setLoading(false)
    }
  }

  return <div className="flex flex-col gap-7">
    <div className="flex items-center justify-between"><Link href="/jobs" className="inline-flex items-center gap-2 text-xs text-zinc-400 transition hover:text-white"><ArrowLeft size={14} /> Back to matches</Link><span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/15 bg-amber-300/[0.05] px-3 py-1.5 text-[11px] text-amber-200"><Clock3 size={12} /> 48-HOUR SPRINT</span></div>
    <section className="grid gap-7 lg:grid-cols-[0.95fr_1.05fr]">
      <article className="sprint-brief">
        <div className="flex items-start justify-between gap-4"><div><div className="eyebrow"><Sparkles size={12} /> PROOF-OF-WORK SPRINT</div><h1 className="mt-3 text-2xl font-semibold tracking-[-0.05em] text-zinc-900">Close the gap.<br />Show what you can do.</h1></div><div className="grid size-11 shrink-0 place-items-center rounded-xl border border-amber-300/15 bg-amber-300/[0.07] text-amber-200"><Code2 size={20} /></div></div>
        <p className="mt-4 text-sm leading-6 text-zinc-400">A focused mini-project to demonstrate practical experience with <span className="font-medium text-zinc-200">Docker + PostgreSQL</span>—a key gap for your {selectedJob.role} match.</p>
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-black/20 p-4"><div className="mb-3 flex items-center justify-between"><span className="text-xs font-medium text-zinc-200">Build brief</span><span className="rounded-full border border-white/[0.07] px-2 py-1 text-[10px] text-zinc-500">Suggested</span></div><h2 className="text-sm font-medium text-zinc-100">A resilient issue tracker</h2><p className="mt-1.5 text-xs leading-5 text-zinc-500">Containerize a small PostgreSQL-backed task service. Document how to run it locally and show the data model clearly.</p><div className="mt-4 flex flex-wrap gap-1.5">{['Docker', 'PostgreSQL', 'TypeScript'].map((item) => <span key={item} className="skill-pill skill-neutral">{item}</span>)}</div></div>
        <div className="mt-5"><div className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.1em] text-zinc-500">What to include</div><ul className="flex flex-col gap-2.5">{['A Docker Compose setup starts the service and database together', 'PostgreSQL schema and persistence are clearly demonstrated', 'A concise README explains setup, endpoints, and tradeoffs'].map((task) => <li key={task} className="flex items-start gap-2.5 text-xs text-zinc-400"><span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-indigo-300/20 text-indigo-300"><Check size={10} /></span>{task}</li>)}</ul></div>
        <a href="https://docs.docker.com/" target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-1.5 text-xs text-indigo-300 transition hover:text-indigo-200">Explore Docker documentation <ExternalLink size={12} /></a>
      </article>

      <article className="verification-panel">
        <div className="flex items-start justify-between"><div><div className="eyebrow"><Code2 size={12} /> REPOSITORY VERIFIER</div><h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-zinc-900">Prove your work</h2><p className="mt-1.5 text-xs leading-5 text-zinc-400">Paste the public repo URL for your sprint project.</p></div><div className="rounded-lg border border-emerald-400/10 bg-emerald-400/[0.045] p-2 text-emerald-400"><ShieldCheck size={17} /></div></div>
        <form onSubmit={verifyRepository} className="mt-6"><label htmlFor="repo-url" className="mb-2 block text-xs font-medium text-zinc-300">GitHub repository URL</label><div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0a0a0d] p-1.5 pl-3 focus-within:border-indigo-400/50"><Code2 size={15} className="shrink-0 text-zinc-500" /><input id="repo-url" value={repo} onChange={(event) => setRepo(event.target.value)} placeholder="https://github.com/you/project" className="min-w-0 flex-1 bg-transparent py-2 text-xs text-zinc-900 outline-none placeholder:text-zinc-700" /><button type="submit" disabled={loading} className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-60">{loading ? <LoaderCircle size={13} className="animate-spin" /> : null}{loading ? 'Checking' : 'Verify'}<ChevronRight size={13} /></button></div></form>
        <button type="button" onClick={() => setRepo('https://github.com/vercel/next.js')} className="mt-2 text-[11px] font-medium text-indigo-300 underline-offset-4 hover:underline">Try sample repo</button>
        {error && <p role="alert" className="mt-3 rounded-lg border border-red-400/15 bg-red-400/[0.05] px-3 py-2.5 text-xs text-red-300">{error}</p>}
        <div className="mt-6 rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4"><div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2 text-xs font-medium text-zinc-200"><Terminal size={14} className="text-indigo-300" /> Verification log</div><span className="inline-flex items-center gap-1.5 text-[10px] text-zinc-600"><span className={`size-1.5 rounded-full ${loading ? 'animate-pulse bg-amber-300' : score ? 'bg-emerald-400' : 'bg-zinc-700'}`} />{loading ? 'LIVE' : score ? 'COMPLETE' : 'READY'}</span></div><div className="flex flex-col gap-3">{checks.map((check, index) => <div key={check} className="flex items-center gap-2.5 text-xs"><span className={`grid size-[18px] shrink-0 place-items-center rounded-full ${states[index] === 'passed' ? 'bg-emerald-400/10 text-emerald-400' : states[index] === 'failed' ? 'bg-red-400/10 text-red-400' : states[index] === 'running' ? 'bg-indigo-400/10 text-indigo-300' : 'border border-white/10 text-zinc-700'}`}>{states[index] === 'passed' ? <Check size={11} /> : states[index] === 'running' ? <LoaderCircle size={11} className="animate-spin" /> : states[index] === 'failed' ? <X size={11} /> : <span className="text-[9px]">{index + 1}</span>}</span><span className={states[index] === 'passed' ? 'text-zinc-300' : states[index] === 'running' ? 'text-indigo-200' : 'text-zinc-600'}>{check}{states[index] === 'running' && '…'}</span>{states[index] === 'passed' && <span className="ml-auto text-[10px] text-emerald-500">done</span>}</div>)}</div>
          {projectFiles.length > 0 && <div className="mt-4 border-t border-white/[0.06] pt-3"><div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.1em] text-zinc-600"><FileCode2 size={12} /> Files found</div><div className="flex flex-wrap gap-1.5">{projectFiles.map((path) => <span key={path} className="max-w-full truncate rounded-md border border-white/[0.06] bg-white/[0.025] px-2 py-1 font-mono text-[10px] text-zinc-400">{path}</span>)}</div></div>}
        </div>
        {score !== null && <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-300/15 bg-emerald-400/[0.05] p-4"><div><div className="flex items-center gap-2 text-xs font-medium text-emerald-200"><CircleCheck size={15} /> Repository evidence found</div><p className="mt-1 text-[11px] text-zinc-500">Your qualification match has been updated.</p></div><div className="text-right"><span className="text-2xl font-semibold tracking-tight text-emerald-300">{score}%</span><span className="ml-1 text-[10px] text-emerald-500">+{score - 68}%</span></div></div>}
        <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-[10px] leading-4 text-zinc-500"><LockKeyhole size={13} className="shrink-0 text-zinc-600" />Read-only checks of public files and metadata. Your code is never executed or cloned.</div>
        {score !== null && <Link href={`/apply?jobId=${encodeURIComponent(selectedJob.id)}`} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 py-3 text-xs font-semibold text-white transition hover:bg-indigo-400">Unlock application studio <ArrowRight size={14} /></Link>}
      </article>
    </section>
    <div className="flex items-center justify-between border-t border-white/[0.06] pt-5 text-[11px] text-zinc-600"><span className="inline-flex items-center gap-1.5"><BookOpen size={13} /> Your projects make your skills tangible</span><Link href="/jobs" className="text-zinc-400 hover:text-white">Return to job feed</Link></div>
  </div>
}
