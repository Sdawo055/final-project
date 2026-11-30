'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ArrowDownUp, ArrowRight, ArrowUpRight, Bookmark, BriefcaseBusiness, Check, ChevronDown, CircleHelp, Clock3, MapPin, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { jobs } from '@/lib/vettedstack-data'

function MatchRing({ value, label, tone }: { value: number; label: string; tone: 'indigo' | 'green' }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={`match-ring ${tone}`} style={{ '--score': `${value}%` } as React.CSSProperties}><span>{value}<small>%</small></span></div>
      <span className="max-w-[88px] text-[11px] leading-[1.35] text-zinc-400">{label}</span>
    </div>
  )
}

export function JobsView() {
  const [search, setSearch] = useState('')
  const [saved, setSaved] = useState<string[]>([])
  const [sort, setSort] = useState<'Best match' | 'Most recent'>('Best match')
  const visibleJobs = useMemo(() => jobs.filter((job) => `${job.company} ${job.role} ${job.location} ${job.matched.join(' ')}`.toLowerCase().includes(search.toLowerCase())), [search])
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
          <h1 className="mt-3 text-3xl font-semibold tracking-[-0.055em] text-white sm:text-[40px]">Good morning, Alex<span className="text-indigo-400">.</span></h1>
          <p className="mt-2.5 text-sm leading-6 text-zinc-400">A better shortlist starts with a better fit. Here are <span className="font-medium text-zinc-200">{visibleJobs.length} roles</span> matched to your skills and what you care about.</p>
        </div>
        <Link href="/onboarding" className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-3.5 py-2.5 text-xs text-zinc-300 transition hover:border-indigo-400/40 hover:text-white"><SlidersHorizontal size={14} /> Edit career calibration <ArrowUpRight size={13} className="text-zinc-500" /></Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Career profile summary">
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Roles in your lane</span><BriefcaseBusiness size={16} className="text-indigo-300" /></div><div className="stat-value">24<span className="stat-sub"> this week</span></div><div className="stat-foot"><span className="text-emerald-400">↑ 18%</span> more than last week</div></div>
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Strong matches</span><Sparkles size={16} className="text-amber-300" /></div><div className="stat-value">8<span className="stat-sub"> roles over 75%</span></div><div className="stat-foot">Your sweet spot is <span className="text-zinc-300">product engineering</span></div></div>
        <div className="stat-card"><div className="flex items-center justify-between"><span className="stat-label">Proof points verified</span><Check size={16} className="text-emerald-400" /></div><div className="stat-value">12<span className="stat-sub"> across 3 projects</span></div><div className="stat-foot"><span className="text-emerald-400">↑ 2 new</span> since your last sync</div></div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-indigo-300/15 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.15),transparent_55%),linear-gradient(135deg,#14141b,#101014)] p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5"><div className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-300/20 bg-indigo-400/10 text-indigo-300"><Sparkles size={19} /></div><div><p className="text-sm font-medium text-zinc-100">Your calibration is looking sharp</p><p className="mt-1 max-w-xl text-xs leading-5 text-zinc-400">12 verified skills are backing your matches. Finish your GitHub sync to unlock deeper project evidence.</p></div></div>
          <Link href="/onboarding" className="inline-flex w-fit items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_6px_24px_rgba(99,102,241,0.22)] transition hover:bg-indigo-400">Complete your profile <ArrowRight size={14} /></Link>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><div className="eyebrow">CURATED FOR YOU</div><h2 className="mt-2 text-xl font-semibold tracking-[-0.04em]">Your job matches <span className="ml-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 align-middle text-[11px] font-medium text-zinc-400">{visibleJobs.length}</span></h2></div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label className="search-wrap"><Search size={15} className="shrink-0 text-zinc-500" /><input aria-label="Search jobs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search roles, skills, companies" /></label>
            <button className="filter-button" onClick={() => setSort(sort === 'Best match' ? 'Most recent' : 'Best match')}><ArrowDownUp size={14} />{sort}<ChevronDown size={13} /></button>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          {displayedJobs.map((job) => {
            const isSaved = saved.includes(job.id)
            return <article key={job.id} className="job-card">
              <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
                <div className="flex min-w-0 flex-1 gap-4">
                  <div className={`company-mark ${job.logoTone}`}>{job.logo}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2"><h3 className="text-[15px] font-semibold tracking-[-0.025em] text-zinc-100">{job.role}</h3>{job.featured && <span className="featured-pill"><Sparkles size={11} /> TOP FIT</span>}</div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400"><span className="font-medium text-zinc-300">{job.company}</span><span className="text-zinc-700">·</span><span className="inline-flex items-center gap-1"><MapPin size={12} />{job.location}</span><span className="text-zinc-700">·</span><span className="font-medium text-zinc-300">{job.salary}</span></div>
                    <p className="mt-3 max-w-3xl text-xs leading-5 text-zinc-400">{job.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Matched skills">{job.matched.map((skill) => <span className="skill-pill skill-matched" key={skill}><Check size={11} />{skill}</span>)}{job.missing.map((skill) => <span className="skill-pill skill-missing" key={skill}><X size={11} />{skill}</span>)}</div>
                  </div>
                </div>
                <div className="flex flex-col justify-between gap-4 border-t border-white/[0.06] pt-4 xl:min-w-[360px] xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
                  <div className="flex items-center justify-between gap-4"><MatchRing value={job.qualification} label="Skill qualification" tone="indigo" /><div className="h-8 w-px bg-white/[0.07]" /><MatchRing value={job.vibe} label="Preference & vibe fit" tone="green" /><div className="hidden text-zinc-700 xl:block"><CircleHelp size={15} /></div></div>
                  <div className="flex items-center justify-between gap-3"><span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500"><Clock3 size={12} /> Posted {job.posted}</span><div className="flex items-center gap-2"><button className={`icon-button ${isSaved ? 'text-indigo-300' : ''}`} aria-label={isSaved ? 'Remove saved job' : 'Save job'} onClick={() => setSaved((current) => isSaved ? current.filter((id) => id !== job.id) : [...current, job.id])}><Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} /></button>{job.qualification >= 75 ? <Link href="/apply" className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400">Generate application packet <ArrowRight size={14} /></Link> : <Link href="/sprint" className="inline-flex items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.08] px-3.5 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/[0.13]">Bridge skill gaps <ArrowRight size={14} /></Link>}</div></div>
                </div>
              </div>
            </article>
          })}
          {visibleJobs.length === 0 && <div className="empty-state"><Search size={18} /><p>No roles match “{search}”. Try a different search.</p></div>}
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3 text-xs text-zinc-500"><span><span className="font-medium text-zinc-300">{visibleJobs.length} of {jobs.length}</span> sample matches shown</span>{search && <button type="button" onClick={() => setSearch('')} className="inline-flex items-center gap-1.5 text-zinc-300 transition hover:text-white">Clear search <ArrowRight size={13} /></button>}</div>
      </section>
      <p className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-600"><CircleHelp size={12} /> Match scores are estimates based on the sample profile and role requirements.</p>
    </div>
  )
}
