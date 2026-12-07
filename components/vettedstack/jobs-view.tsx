'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowDownUp, ArrowRight, ArrowUpRight, Bookmark, BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, MapPin, Search, SlidersHorizontal, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { JobDevelopmentSection } from '@/components/vettedstack/job-development-section'
import type { JobDevelopmentPlan } from '@/lib/job-development'
import { jobs } from '@/lib/vettedstack-data'
import { JobLocationSettings } from '@/components/vettedstack/job-location-settings'
import { matchesJobLocation, type JobSearchLocation, type WorkflowJob } from '@/lib/job-location'

type JobPlanWithProgress = JobDevelopmentPlan & { completedStepIds: string[] }

function WorkflowJobCard({ job }: { job: WorkflowJob }) {
  return (
    <article className="workflow-job-card">
      <div className="workflow-job-heading">
        <h3>{job.role}</h3>
        <p>{job.company}</p>
      </div>
      <div className="workflow-job-meta">
        <span className="inline-flex items-center gap-1"><MapPin size={12} />{job.location}</span>
        {job.salary && <><span aria-hidden="true">·</span><span>{job.salary}</span></>}
      </div>
      {job.description && <p className="text-xs leading-5 text-zinc-600">{job.description}</p>}
      {job.url && <a className="workflow-job-link" href={job.url} target="_blank" rel="noreferrer">View opportunity <ArrowUpRight size={13} /></a>}
    </article>
  )
}

function FitMeter({ value, label, tone }: { value: number; label: string; tone: 'indigo' | 'green' }) {
  return <div className="fit-meter"><div className="flex items-center justify-between gap-3"><span>{label}</span><span className="font-semibold text-[#2C221E]">{value}%</span></div><div className={`fit-track ${tone}`}><span style={{ width: `${value}%` }} /></div></div>
}


export function JobsView({ plans, initialLocation }: { plans: Record<string, JobPlanWithProgress>; initialLocation: JobSearchLocation | null }) {
  const [search, setSearch] = useState('')
  const [saved, setSaved] = useState<string[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchMessage, setSearchMessage] = useState('')
  const [location, setLocation] = useState<JobSearchLocation>(() => initialLocation ?? { scope: 'current', query: '' })
  const [workflowJobs, setWorkflowJobs] = useState<WorkflowJob[]>([])

  function updateLocation(next: JobSearchLocation) {
    setLocation(next)
    setWorkflowJobs([])
    setSearchMessage('')
  }

  async function handleFindJobs() {
    setIsSearching(true)
    setSearchMessage('')

    try {
      const response = await fetch('/api/trigger-jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not start job search')
      }

      const results = Array.isArray(data.jobs) ? data.jobs as WorkflowJob[] : []
      const jobsReceived = typeof data.jobsReceived === 'number' ? data.jobsReceived : results.length
      setWorkflowJobs(results)
      setSearchMessage(results.length
        ? `${results.length} matching jobs returned for ${data.locationLabel ?? 'your selected area'}.`
        : jobsReceived > 0
          ? `None of the ${jobsReceived} returned jobs matched ${data.locationLabel ?? 'your selected area'}. Try widening the search range.`
          : `No matching jobs were returned for ${data.locationLabel ?? 'your selected area'}. Try widening the search range.`)
      document.getElementById('workflow-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (error) {
      setSearchMessage(
        error instanceof Error ? error.message : 'Something went wrong'
      )
    } finally {
      setIsSearching(false)
    }
  }

  const [sort, setSort] = useState<'Best match' | 'Most recent'>('Best match')
  const visibleJobs = useMemo(() => jobs.filter((job) => {
    const inLocation = matchesJobLocation(job.location, location)
    const matchesSearch = `${job.company} ${job.role} ${job.location} ${job.matched.join(' ')} ${job.description} ${job.requiredQualifications.map((item) => item.name).join(' ')} ${job.preferredQualifications.map((item) => item.name).join(' ')}`.toLowerCase().includes(search.toLowerCase())
    return inLocation && matchesSearch
  }), [location, search])
  const displayedJobs = useMemo(() => [...visibleJobs].sort((a, b) => {
    if (sort === 'Best match') return b.qualification - a.qualification
    const ageInHours = (posted: string) => {
      const [amount, unit] = posted.split(' ')
      const value = Number(amount)
      return unit.startsWith('d') ? value * 24 : unit.startsWith('m') ? value / 60 : value
    }
    return ageInHours(a.posted) - ageInHours(b.posted)
  }), [sort, visibleJobs])

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONALIZED FEED</div>
          <h1 className="mt-3 font-serif text-3xl font-normal tracking-[-0.055em] text-zinc-900 sm:text-[40px]">A shortlist with <em className="text-emerald-800">intention.</em></h1>
          <p className="mt-2.5 text-sm leading-6 text-zinc-400">A better shortlist starts with a better fit. Here are <span className="font-medium text-zinc-200">{visibleJobs.length} roles</span> matched to your skills and what you care about.</p>
        </div>
    
<div className="flex flex-wrap items-center gap-3">
  <button
    onClick={handleFindJobs}
    disabled={isSearching}
    className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400 disabled:opacity-50"
  >
    <Sparkles size={14} />
    {isSearching ? 'Searching...' : 'Find New Jobs'}
  </button>

  <Link
    href="/onboarding"
    className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-3.5 py-2.5 text-xs text-zinc-300 transition hover:border-indigo-400/40 hover:text-white"
  >
    <SlidersHorizontal size={14} />
    Edit career calibration
    <ArrowUpRight size={13} className="text-zinc-500" />
  </Link>
</div>

      </section>
      <JobLocationSettings value={location} onChange={updateLocation} />
      {searchMessage && <p className="text-sm text-emerald-400" role="status">{searchMessage}</p>}
      <section className="hidden" aria-label="Career profile summary">
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Roles in your lane</span><BriefcaseBusiness size={16} className="text-indigo-300" /></div><div className="stat-value">24<span className="stat-sub"> this week</span></div><div className="stat-foot"><span className="text-emerald-400">↑ 18%</span> more than last week</div></div>
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Strong matches</span><Sparkles size={16} className="text-amber-300" /></div><div className="stat-value">8<span className="stat-sub"> roles over 75%</span></div><div className="stat-foot">Your sweet spot is <span className="text-zinc-300">product engineering</span></div></div>
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Proof points verified</span><Check size={16} className="text-emerald-400" /></div><div className="stat-value">12<span className="stat-sub"> across 3 projects</span></div><div className="stat-foot"><span className="text-emerald-400">↑ 2 new</span> since your last sync</div></div>
      </section>

      <section className="role-callout">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5"><div className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-300/20 bg-indigo-400/10 text-indigo-300"><Sparkles size={19} /></div><div><p className="text-sm font-medium text-zinc-100">Your calibration is looking sharp</p><p className="mt-1 max-w-xl text-xs leading-5 text-zinc-400">12 verified skills are backing your matches. Finish your GitHub sync to unlock deeper project evidence.</p></div></div>
          <Link href="/onboarding" className="inline-flex w-fit items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_24px_rgba(99,102,241,0.22)] transition hover:bg-indigo-400">Complete your profile <ArrowRight size={14} /></Link>
        </div>
      </section>

      {workflowJobs.length > 0 && (
        <section id="workflow-results" className="workflow-results" aria-labelledby="workflow-results-heading">
          <div>
            <div className="eyebrow">LIVE FROM YOUR JOB SEARCH</div>
            <h2 id="workflow-results-heading" className="mt-2 text-xl font-semibold tracking-[-0.04em]">{location.scope === 'remote' ? 'Remote opportunities' : `Opportunities near ${location.query || 'your selected area'}`}</h2>
          </div>
          {workflowJobs.map((job) => <WorkflowJobCard key={job.id} job={job} />)}
        </section>
      )}
      <section>
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><div className="eyebrow">CURATED FOR YOU</div><h2 className="mt-2 text-xl font-semibold tracking-[-0.04em]">Your job matches <span className="ml-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 align-middle text-[11px] font-medium text-zinc-400">{visibleJobs.length}</span></h2></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="search-wrap"><Search size={15} className="shrink-0 text-zinc-500" /><input aria-label="Search jobs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles, skills, companies" /></label>
            <button className="filter-button" onClick={() => setSort(sort === 'Best match' ? 'Most recent' : 'Best match')}><ArrowDownUp size={14} />{sort}<ChevronDown size={13} /></button>
          </div>
        </div>
        <div className="job-grid">
          {displayedJobs.map((job) => {
            const isSaved = saved.includes(job.id)
            const plan = plans[job.id]
            return <article key={job.id} className="job-card">
              <div className="flex flex-col gap-5 2xl:flex-row 2xl:items-start">
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className={`company-mark ${job.logoTone}`}>{job.logo}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-[15px] font-semibold tracking-[-0.025em] text-zinc-100">{job.role}</h3>{job.featured && <span className="featured-pill"><Sparkles size={11} /> TOP FIT</span>}</div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400"><span className="font-medium text-zinc-300">{job.company}</span><span className="text-zinc-700">·</span><span className="inline-flex items-center gap-1"><MapPin size={12} />{job.location}</span><span className="text-zinc-700">·</span><span className="font-medium text-zinc-300">{job.salary}</span></div>
                    <p className="mt-3 max-w-3xl text-xs leading-5 text-zinc-400">{job.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Resume evidence and criteria not mentioned">{plan.evidencedSkills.slice(0, 3).map((skill) => <span className="skill-pill skill-matched" key={`evidence-${skill}`}><Check size={11} />{skill}</span>)}{plan.unmentionedSkills.slice(0, 2).map((skill) => <span className="skill-pill skill-missing" key={`unmentioned-${skill}`}>Not in resume: {skill}</span>)}{!plan.resumeProvided && <span className="skill-pill skill-neutral">Upload a resume for personalized evidence</span>}</div>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-4 2xl:min-w-[360px] 2xl:border-l 2xl:border-t-0 2xl:pl-6 2xl:pt-0">
                  <div className="flex items-center justify-between gap-4"><FitMeter value={job.qualification} label="Skill qualification" tone="indigo" /><FitMeter value={job.vibe} label="Preference fit" tone="green" /></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500"><Clock3 size={12} /> Posted {job.posted}</span><div className="flex items-center gap-2"><button className={`icon-button ${isSaved ? 'text-indigo-300' : ''}`} aria-label={isSaved ? 'Remove saved job' : 'Save job'} onClick={() => setSaved((current) => isSaved ? current.filter((id) => id !== job.id) : [...current, job.id])}><Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} /></button>{job.qualification >= 75 ? <Link href={`/apply?jobId=${encodeURIComponent(job.id)}`} className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400">Prepare application <ArrowRight size={14} /></Link> : <Link href={`/sprint?jobId=${encodeURIComponent(job.id)}`} className="inline-flex items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.08] px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/[0.13]">Bridge skill gap to unlock <ArrowRight size={14} /></Link>}</div></div>
                    </div>
                  </div>
                <JobDevelopmentSection job={job} plan={plan} />
              </article>

          })}
          {visibleJobs.length === 0 && <div className="empty-state"><Search size={18} /><p>{location.query ? `No roles match ${location.query}${search ? ` and “${search}”` : ''}. Try a wider area or another search.` : 'Choose a location to see matching jobs.'}</p></div>}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs text-zinc-500"><span><span className="font-medium text-zinc-300">{visibleJobs.length} of {jobs.length}</span> sample matches shown</span>{search && <button type="button" onClick={() => setSearch('')} className="inline-flex items-center gap-1.5 text-zinc-300 transition hover:text-white">Clear search <ArrowRight size={13} /></button>}</div>
      </section>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-600"><CircleHelp size={12} /> Match scores are estimates based on the sample profile and role requirements.</p>
    </div>
  )
}
