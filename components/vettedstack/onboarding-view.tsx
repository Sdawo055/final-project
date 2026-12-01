'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, Check, CheckCircle2, ChevronRight, Code2, FileUp, Heart, LoaderCircle, RefreshCw, Sparkles, Target, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { saveOnboardingProfile } from '@/app/actions/onboarding'
import { dislikeOptions, roleOptions, techOptions } from '@/lib/vettedstack-data'
import type { OnboardingAnswers } from '@/lib/onboarding-types'

const steps = ['Resume', 'GitHub', 'Target roles', 'Your preferences']

export function OnboardingView({ initialProfile }: { initialProfile: OnboardingAnswers | null }) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [fileName, setFileName] = useState(initialProfile?.resumeFilename ?? '')
  const [username, setUsername] = useState(initialProfile?.githubUsername ?? 'alexmorgan')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [roleError, setRoleError] = useState('')
  const [syncingGithub, setSyncingGithub] = useState(false)
  const [githubStatus, setGithubStatus] = useState<'idle' | 'synced' | 'error'>('idle')
  const [githubMessage, setGithubMessage] = useState('')
  const [roles, setRoles] = useState<string[]>(initialProfile?.roles ?? ['Frontend', 'Full-Stack'])
  const [loves, setLoves] = useState<string[]>(initialProfile?.loves ?? ['React', 'TypeScript', 'Design systems'])
  const [dislikes, setDislikes] = useState<string[]>(initialProfile?.dislikes ?? ['Legacy systems'])
  const uploadRef = useRef<HTMLInputElement>(null)
  const toggle = (value: string, selected: string[], update: (items: string[]) => void) => update(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])
  async function syncGithub() {
    if (!/^[a-zA-Z0-9-]{1,39}$/.test(username)) {
      setGithubStatus('error')
      setGithubMessage('Enter a valid GitHub username to sync.')
      return
    }
    setSyncingGithub(true)
    setGithubStatus('idle')
    setGithubMessage('')
    try {
      const response = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000) })
      if (!response.ok) throw new Error(response.status === 404 ? 'That public GitHub account wasn’t found.' : `GitHub returned ${response.status}. Try again shortly.`)
      const profile = await response.json() as { login: string; public_repos: number }
      setGithubStatus('synced')
      setGithubMessage(`Synced @${profile.login} · ${profile.public_repos} public repositories`)
    } catch (caught) {
      setGithubStatus('error')
      setGithubMessage(caught instanceof Error ? caught.message : 'Could not sync GitHub right now.')
    } finally {
      setSyncingGithub(false)
    }
  }

  function skipStep() {
    if (step === 0) setFileName('')
    if (step === 1) {
      setUsername('')
      setGithubStatus('idle')
      setGithubMessage('')
    }
    if (step === 3) {
      setDislikes([])
      void findMatches([])
      return
    }
    setStep((current) => Math.min(3, current + 1))
  }

  function continueStep() {
    if (step === 2 && roles.length === 0) {
      setRoleError('Choose at least one target role to continue.')
      return
    }
    setRoleError('')
    setStep((current) => Math.min(3, current + 1))
  }

  async function findMatches(dislikesToSave = dislikes) {
    setIsSaving(true)
    setSaveError('')

    try {
      await saveOnboardingProfile({ resumeFilename: fileName, githubUsername: username, roles, loves, dislikes: dislikesToSave })
      router.push('/jobs')
    } catch {
      setSaveError('Could not save your profile. Please try again.')
      setIsSaving(false)
    }
  }

  return <div className="mx-auto max-w-[980px]">
    <div className="mb-7 flex items-center justify-between"><Link href="/jobs" className="inline-flex items-center gap-2 text-xs text-zinc-400 transition hover:text-white"><ArrowLeft size={14} /> Back to matches</Link><span className="rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] text-zinc-400">CAREER CALIBRATION</span></div>
    <div className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-12">
      <aside className="lg:pt-7"><div className="eyebrow"><Sparkles size={12} /> BETTER FIT STARTS HERE</div><h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-white">Make your next move <span className="text-indigo-400">count.</span></h1><p className="mt-3 text-sm leading-6 text-zinc-400">A few details help us find roles you&apos;ll actually want—and prove you&apos;re right for.</p>
        <div className="mt-8 flex gap-2.5 lg:flex-col">{steps.map((label, index) => <div key={label} className={`step-rail ${index === step ? 'step-rail-active' : ''} ${index < step ? 'step-rail-done' : ''}`}><span className="step-number">{index < step ? <Check size={13} /> : `0${index + 1}`}</span><span className="hidden text-xs sm:inline lg:inline">{label}</span></div>)}</div>
        <div className="mt-8 hidden rounded-xl border border-emerald-400/10 bg-emerald-400/[0.035] p-4 lg:block"><div className="flex items-center gap-2 text-xs font-medium text-emerald-300"><BadgeCheck size={15} /> Evidence-first matching</div><p className="mt-2 text-[11px] leading-5 text-zinc-500">Your skills are matched to real project evidence—not just keywords on a resume.</p></div>
      </aside>

      <section className="calibration-card">
        <div className="mb-7 flex items-start justify-between gap-4"><div><div className="eyebrow">STEP {step + 1} OF 4</div><h2 className="mt-2 text-xl font-semibold tracking-[-0.04em] text-white">{['Start with your resume', 'Connect your GitHub', 'What are you looking for?', 'Your personal dealbreakers'][step]}</h2><p className="mt-1.5 text-xs leading-5 text-zinc-400">{['We’ll use it as a starting point for your skills profile.', 'We’ll look at public projects to verify what you’ve built.', 'Pick the roles and tools you want to work with.', 'Tell us what to avoid. Good fit goes both ways.'][step]}</p></div><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-300/15 bg-indigo-400/[0.08] text-indigo-300">{[<FileUp key="resume" size={18} />, <Code2 key="github" size={18} />, <Target key="target" size={18} />, <Heart key="heart" size={18} />][step]}</span></div>
        {step === 0 && <div><button type="button" onClick={() => uploadRef.current?.click()} className="upload-zone"><span className="upload-icon"><FileUp size={20} /></span><span className="mt-3 text-sm font-medium text-zinc-200">{fileName || 'Drop your resume here'}</span><span className="mt-1 text-xs text-zinc-500">PDF format · up to 10 MB</span><span className="mt-4 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-zinc-300">Browse files</span></button><input ref={uploadRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(event) => setFileName(event.target.files?.[0]?.name ?? '')} /><p className="mt-3 text-center text-[11px] text-zinc-600">Your resume is only used to build your match profile.</p></div>}
        {step === 1 && <div><label htmlFor="github-user" className="mb-2 block text-xs font-medium text-zinc-300">GitHub username</label><div className="flex items-center rounded-lg border border-white/10 bg-[#0b0b0e] px-3 focus-within:border-indigo-400/50"><Code2 size={16} className="shrink-0 text-zinc-500" /><span className="ml-2 text-xs text-zinc-600">github.com/</span><input id="github-user" value={username} onChange={(event) => { setUsername(event.target.value.replace(/[^a-zA-Z0-9-]/g, '')); setGithubStatus('idle'); setGithubMessage('') }} placeholder="your-username" className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-700" /></div><div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="inline-flex items-center gap-2 text-[11px] leading-5 text-zinc-500"><BadgeCheck size={14} className="shrink-0 text-emerald-400" />Public profile and repository list only.</p><button type="button" onClick={syncGithub} disabled={syncingGithub} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-indigo-300/30 hover:text-white disabled:opacity-60">{syncingGithub ? <LoaderCircle size={13} className="animate-spin" /> : <RefreshCw size={13} />}{syncingGithub ? 'Syncing' : 'Sync profile'}</button></div>{githubMessage && <p role="status" className={`mt-3 flex items-center gap-2 text-xs ${githubStatus === 'error' ? 'text-red-300' : 'text-emerald-300'}`}>{githubStatus === 'synced' ? <CheckCircle2 size={14} /> : githubStatus === 'error' ? <X size={14} /> : null}{githubMessage}</p>}<div className="mt-4 rounded-lg border border-emerald-400/10 bg-emerald-400/[0.04] p-3 text-[11px] text-emerald-300">We never run or clone your code.</div></div>}
        {step === 2 && <div className="flex flex-col gap-6"><fieldset><legend className="mb-3 text-xs font-medium text-zinc-300">Target roles <span className="font-normal text-zinc-600">(choose all that fit)</span></legend><div className="grid grid-cols-2 gap-2">{roleOptions.map((role) => <button type="button" key={role} onClick={() => { toggle(role, roles, setRoles); setRoleError('') }} className={`choice-chip ${roles.includes(role) ? 'choice-chip-active' : ''}`} aria-pressed={roles.includes(role)}>{roles.includes(role) && <Check size={14} />}{role}</button>)}</div>{roleError && <p role="alert" className="mt-2 text-xs text-red-300">{roleError}</p>}</fieldset><fieldset><legend className="mb-3 text-xs font-medium text-zinc-300">Tech I love <span className="font-normal text-zinc-600">(pick a few)</span></legend><div className="flex flex-wrap gap-2">{techOptions.map((tech) => <button type="button" key={tech} onClick={() => toggle(tech, loves, setLoves)} className={`choice-chip ${loves.includes(tech) ? 'choice-chip-active' : ''}`} aria-pressed={loves.includes(tech)}>{loves.includes(tech) && <Check size={13} />}{tech}</button>)}</div></fieldset></div>}
        {step === 3 && <div className="flex flex-col gap-6"><fieldset><legend className="mb-1 text-xs font-medium text-zinc-300">Dealbreakers / tech I dislike</legend><p className="mb-3 text-[11px] text-zinc-600">We’ll down-rank roles that lean heavily on these.</p><div className="flex flex-wrap gap-2">{dislikeOptions.map((item) => <button type="button" key={item} onClick={() => toggle(item, dislikes, setDislikes)} className={`choice-chip ${dislikes.includes(item) ? 'choice-chip-negative' : ''}`} aria-pressed={dislikes.includes(item)}>{dislikes.includes(item) && <X size={13} />}{item}</button>)}</div></fieldset><div className="rounded-xl border border-indigo-300/10 bg-indigo-400/[0.04] p-4"><div className="flex items-center gap-2 text-xs font-medium text-indigo-200"><Sparkles size={14} /> You’re ready to see your fit</div><p className="mt-1.5 text-[11px] leading-5 text-zinc-500">We’ll use your preferences to rank roles. You can edit everything at any time.</p></div></div>}
        {saveError && <p role="alert" className="mt-6 text-xs text-red-300">{saveError}</p>}
        <div className="mt-8 flex items-center justify-between border-t border-white/[0.06] pt-5"><button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0 || isSaving} className="rounded-lg px-3 py-2 text-xs text-zinc-400 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-30">Back</button><div className="flex items-center gap-2">{(step === 0 || step === 1 || step === 3) && <button type="button" onClick={skipStep} disabled={isSaving} className="rounded-lg px-3 py-2 text-xs text-zinc-400 transition hover:text-white disabled:opacity-50">Skip this step</button>}{step < 3 ? <Button type="button" onClick={continueStep} className="gap-2 bg-indigo-500 px-4 text-white hover:bg-indigo-400">Continue <ChevronRight data-icon="inline-end" /></Button> : <Button type="button" onClick={() => findMatches()} disabled={isSaving} className="gap-2 bg-indigo-500 px-4 text-white hover:bg-indigo-400">{isSaving ? <LoaderCircle data-icon="inline-start" className="animate-spin" /> : null}{isSaving ? 'Saving...' : 'Find Matches'}{!isSaving && <ArrowRight data-icon="inline-end" />}</Button>}</div></div>
      </section>
    </div>
  </div>
}
