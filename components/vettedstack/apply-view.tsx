'use client'

import Link from 'next/link'
import { useState } from 'react'
import { BadgeCheck, Check, Clipboard, Download, ExternalLink, FileText, Info, LockKeyhole, Sparkles } from 'lucide-react'
import { jobs } from '@/lib/vettedstack-data'

function EvidenceBadge({ children }: { children: React.ReactNode }) {
  return <span className="evidence-badge"><BadgeCheck size={12} />Verified via {children}</span>
}

export function ApplyView({ jobId }: { jobId?: string }) {
  const job = jobs.find((item) => item.id === jobId) ?? jobs[0]
  const [activeDocument, setActiveDocument] = useState<'resume' | 'letter'>('resume')
  const [copied, setCopied] = useState<string | null>(null)
  const [copyError, setCopyError] = useState('')
  const portal = job.id === 'linear' ? 'https://linear.app/careers' : job.id === 'vercel' ? 'https://vercel.com/careers' : `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(`${job.company} ${job.role}`)}`

  async function copyAnswer(id: string, answer: string) {
    setCopyError('')
    try {
      await navigator.clipboard.writeText(answer)
      setCopied(id)
      window.setTimeout(() => setCopied((current) => current === id ? null : current), 1800)
    } catch {
      setCopyError('Clipboard access isn’t available in this browser. Select and copy the answer instead.')
    }
  }

  const [answerWhy, setAnswerWhy] = useState(`I’m drawn to ${job.company}’s product craft and focus on helping teams work with clarity. I’ve built thoughtful tools that make complex workflows feel simple.`)
  const [answerProject, setAnswerProject] = useState('I led a React and TypeScript design system adopted across 8 teams, reducing UI delivery time by 32% while improving accessibility and consistency.')

  return <div className="flex flex-col gap-7">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><Link href="/jobs" className="mb-4 inline-flex items-center gap-2 text-xs text-zinc-400 transition hover:text-zinc-800">← Back to job matches</Link><div className="eyebrow"><Sparkles size={12} /> EVIDENCE-LOCKED APPLICATION</div><h1 className="mt-2 text-3xl font-semibold tracking-[-0.055em] text-zinc-900">Application studio<span className="text-indigo-400">.</span></h1><p className="mt-1.5 text-xs text-zinc-500">Tailored for <span className="font-medium text-zinc-800">{job.role}</span> at {job.company}</p></div><button onClick={() => window.print()} className="inline-flex items-center gap-2 self-start rounded-lg border border-[#E2D9C8] bg-[#F2ECE1] px-3.5 py-2.5 text-xs font-medium text-[#51443E] transition hover:bg-[#EAE2D6]"><Download size={14} /> Download PDF packet</button></div>

    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-4">
        <div className="document-tabs" role="tablist" aria-label="Application documents"><button type="button" role="tab" aria-selected={activeDocument === 'resume'} onClick={() => setActiveDocument('resume')} className={activeDocument === 'resume' ? 'document-tab active' : 'document-tab'}><FileText size={14} /> Tailored resume</button><button type="button" role="tab" aria-selected={activeDocument === 'letter'} onClick={() => setActiveDocument('letter')} className={activeDocument === 'letter' ? 'document-tab active' : 'document-tab'}><Clipboard size={14} /> Cover letter</button></div>
        {activeDocument === 'resume' ? <section className="document-card" role="tabpanel"><div className="document-toolbar"><div className="flex items-center gap-2"><div className="grid size-8 place-items-center rounded-lg bg-emerald-400/10 text-emerald-400"><FileText size={15} /></div><div><h2 className="text-xs font-medium text-zinc-800">Tailored resume</h2><p className="mt-0.5 text-[10px] text-zinc-500">Edited for this role · Evidence-backed claims</p></div></div></div>
          <div className="resume-sheet"><div className="flex flex-col justify-between gap-2 border-b border-zinc-200 pb-4 sm:flex-row sm:items-start"><div><h3 className="text-xl font-semibold tracking-[-0.04em] text-zinc-900">Alex Morgan</h3><p className="mt-1 text-xs font-medium text-emerald-800">Senior Frontend Engineer</p></div><div className="text-[10px] leading-5 text-zinc-500 sm:text-right">Brooklyn, NY · alex.morgan@email.com<br />alexmorgan.dev · github.com/alexmorgan</div></div>
            <div className="resume-section"><h4>EXPERIENCE</h4><div className="resume-role"><div className="flex flex-col justify-between gap-1 sm:flex-row"><strong>Senior Software Engineer</strong><span>2022 — Present</span></div><p className="mt-0.5 text-emerald-800">Northstar Studio · Brooklyn, NY</p><ul><li><span contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable resume bullet: design system" tabIndex={0}>Led a React and TypeScript design system adopted by 8 product teams, reducing UI delivery time by 32%.</span><EvidenceBadge>GitHub</EvidenceBadge></li><li><span contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable resume bullet: performance" tabIndex={0}>Improved Core Web Vitals through route-level code splitting and optimized rendering across 14 core workflows.</span><EvidenceBadge>Resume</EvidenceBadge></li><li><span contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable resume bullet: collaboration" tabIndex={0}>Partnered with product design to ship accessible components and document implementation patterns.</span><EvidenceBadge>GitHub</EvidenceBadge></li></ul></div><div className="resume-role"><div className="flex flex-col justify-between gap-1 sm:flex-row"><strong>Frontend Developer</strong><span>2019 — 2022</span></div><p className="mt-0.5 text-emerald-800">Daybreak Digital · New York, NY</p><ul><li><span contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable resume bullet: frontend" tabIndex={0}>Built customer-facing React experiences and reusable TypeScript components for high-traffic applications.</span><EvidenceBadge>Resume</EvidenceBadge></li></ul></div></div>
            <div className="resume-section"><h4>SELECTED PROJECT</h4><div className="resume-role"><div className="flex flex-col justify-between gap-1 sm:flex-row"><strong>Open-source component library</strong><span>2024</span></div><ul><li><span contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable resume bullet: open source project" tabIndex={0}>Created a documented library of accessible UI primitives used by 240+ developers.</span><EvidenceBadge>GitHub</EvidenceBadge></li></ul></div></div>
            <div className="resume-section"><h4>SKILLS</h4><p className="text-[11px] leading-5 text-zinc-600">React · TypeScript · Next.js · Design Systems · Accessibility · GraphQL</p></div></div>
          <div className="document-footnote"><Info size={13} /> Edit any bullet inline. Verified badges show where the evidence came from.</div></section> : <section className="document-card" role="tabpanel"><div className="document-toolbar"><div><h2 className="text-xs font-medium text-zinc-800">Cover letter</h2><p className="mt-0.5 text-[10px] text-zinc-500">Role-specific draft · Editable</p></div><EvidenceBadge>Resume + GitHub</EvidenceBadge></div><div className="cover-letter" contentEditable suppressContentEditableWarning role="textbox" aria-label="Editable cover letter" tabIndex={0}><p>Dear {job.company} team,</p><p>I&apos;m excited to apply for the {job.role} role. Your focus on making software teams feel focused resonates with the product experiences I&apos;ve spent my career building.</p><p>At Northstar Studio, I led a React and TypeScript design system adopted across eight product teams, improving delivery speed by 32%. I enjoy pairing thoughtful interaction design with robust, accessible implementation—the kind of detail that makes a product feel effortless.</p><p>I&apos;d love to bring my frontend experience and product sensibility to your team.</p><p>Best,<br />Alex</p></div></section>}
      </div>

      <aside className="flex flex-col gap-4 xl:sticky xl:top-[92px]">
        <section className="packet-card"><div className="flex items-start justify-between"><div><div className="eyebrow"><LockKeyhole size={11} /> APPLICATION PACKET</div><h2 className="mt-2 text-base font-semibold tracking-[-0.035em] text-zinc-900">Ready when you are</h2></div><div className="grid size-9 place-items-center rounded-lg border border-emerald-300/10 bg-emerald-300/[0.06] text-emerald-400"><Check size={16} /></div></div>
          <div className="mt-5 flex flex-col gap-3">{['Tailored resume', 'Cover letter', 'Screening answers', 'Verified evidence'].map((item) => <div key={item} className="flex items-center justify-between text-xs"><span className="text-zinc-500">{item}</span><span className="inline-flex items-center gap-1 text-[10px] text-emerald-700"><Check size={12} /> Included</span></div>)}</div>
          <div className="my-5 h-px bg-[#E2D9C8]" /><h3 className="text-xs font-medium text-zinc-800">Screening questions</h3><p className="mt-1 text-[10px] leading-4 text-zinc-500">Answers grounded in your experience. Copy, edit, and review before sharing.</p>
          <div className="mt-4 flex items-center justify-between gap-2"><label className="text-[11px] font-medium text-zinc-600" htmlFor="screening-one">Why {job.company}?</label><button type="button" aria-label={`Copy answer for why ${job.company}`} onClick={() => void copyAnswer('why', answerWhy)} className="copy-button"><Clipboard size={12} />{copied === 'why' ? 'Copied' : 'Copy'}</button></div><textarea id="screening-one" value={answerWhy} onChange={(event) => setAnswerWhy(event.target.value)} className="screening-answer" rows={4} />
          <div className="mt-3 flex items-center justify-between gap-2"><label className="text-[11px] font-medium text-zinc-600" htmlFor="screening-two">What project are you proud of?</label><button type="button" aria-label="Copy answer for proud project" onClick={() => void copyAnswer('project', answerProject)} className="copy-button"><Clipboard size={12} />{copied === 'project' ? 'Copied' : 'Copy'}</button></div><textarea id="screening-two" value={answerProject} onChange={(event) => setAnswerProject(event.target.value)} className="screening-answer" rows={4} />
          {copyError && <p role="status" className="mt-2 text-[10px] text-amber-800">{copyError}</p>}
          <button onClick={() => window.print()} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-3 text-xs font-semibold text-white transition hover:bg-indigo-400"><Download size={14} /> Download PDF packet</button><a href={portal} target="_blank" rel="noreferrer" className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#D8CEBE] bg-[#FAF7F2] px-4 py-3 text-xs font-semibold text-[#4A5D4E] transition hover:bg-[#F2ECE1]">Open job portal <ExternalLink size={13} /></a>
          <p className="mt-3 text-center text-[10px] leading-4 text-zinc-500">Review each answer before submitting. Your words, your call.</p>
        </section>
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-300/15 bg-emerald-300/[0.05] p-3.5 text-[10px] leading-4 text-zinc-600"><BadgeCheck size={14} className="mt-0.5 shrink-0 text-emerald-700" /><p><span className="font-medium text-zinc-800">Evidence-led, never invented.</span> Resume claims are linked to your resume or public project proof.</p></div>
        <Link href={`/sprint?jobId=${encodeURIComponent(job.id)}`} className="flex items-center justify-between rounded-xl border border-[#E2D9C8] bg-[#F2ECE1] px-4 py-3 text-xs text-zinc-600 transition hover:border-[#CFC5B6]"><span>Improve your match</span><span className="text-emerald-800">Take a sprint →</span></Link>
      </aside>
    </div>
  </div>
}
