'use client'

import { useState } from 'react'
import { Check, CheckCircle2, ExternalLink, LoaderCircle, Sparkles } from 'lucide-react'
import { setImprovementStep } from '@/app/actions/onboarding'
import type { JobDevelopmentPlan, DevelopmentStep } from '@/lib/job-development'
import type { Job } from '@/lib/vettedstack-data'

type JobPlanWithProgress = JobDevelopmentPlan & { completedStepIds: string[] }

function StepRow({
  jobId,
  step,
  required,
  completed,
  busy,
  onToggle,
}: {
  jobId: string
  step: DevelopmentStep
  required: boolean
  completed: boolean
  busy: boolean
  onToggle: (stepId: string) => void
}) {
  return (
    <li className={`development-step ${required ? 'development-step-required' : ''}`}>
      <span className={`development-status ${completed ? 'development-status-complete' : ''}`} aria-hidden="true">
        {completed ? <CheckCircle2 size={16} /> : <span />}
      </span>
      <div className="development-copy">
        <div className="development-title-row">
          <h6>{step.title}</h6>
          {required && <span className="development-required-label">Required</span>}
        </div>
        <p>{step.description}</p>
        <p className="development-why"><strong>Why it matters:</strong> {step.why}</p>
        <div className="development-links">
          <a href={step.resourceUrl} target="_blank" rel="noreferrer">{step.resourceLabel}<ExternalLink size={11} /></a>
          {step.certification && <a href={step.certification.url} target="_blank" rel="noreferrer">{step.certification.label}<ExternalLink size={11} /></a>}
        </div>
      </div>
      <button
        type="button"
        className={`development-toggle ${completed ? 'development-toggle-done' : ''}`}
        aria-pressed={completed}
        aria-label={`${completed ? 'Mark incomplete' : 'Mark complete'}: ${step.title}`}
        disabled={busy}
        onClick={() => onToggle(step.id)}
        data-job-id={jobId}
      >
        {busy ? <LoaderCircle size={13} className="animate-spin" /> : completed ? <Check size={13} /> : null}
        {completed ? 'Completed' : 'Mark complete'}
      </button>
    </li>
  )
}

export function JobDevelopmentSection({ job, plan }: { job: Pick<Job, 'id' | 'role' | 'qualification'>; plan: JobPlanWithProgress }) {
  const [completedSteps, setCompletedSteps] = useState(() => new Set(plan.completedStepIds))
  const [savingStepId, setSavingStepId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const allSteps = [...plan.required, ...plan.optional]
  const completedCount = allSteps.filter((step) => completedSteps.has(step.id)).length

  async function toggleStep(stepId: string) {
    const completed = !completedSteps.has(stepId)
    setError('')
    setSavingStepId(stepId)
    setCompletedSteps((current) => {
      const next = new Set(current)
      if (completed) next.add(stepId)
      else next.delete(stepId)
      return next
    })

    try {
      await setImprovementStep(job.id, stepId, completed)
    } catch (caught) {
      setCompletedSteps((current) => {
        const next = new Set(current)
        if (completed) next.delete(stepId)
        else next.add(stepId)
        return next
      })
      setError(caught instanceof Error ? caught.message : 'Your progress could not be saved. Please try again.')
    } finally {
      setSavingStepId(null)
    }
  }

  return (
    <section className="job-development" aria-labelledby={`development-title-${job.id}`}>
      <div className="development-heading">
        <div>
          <div className="eyebrow"><Sparkles size={12} /> ROLE-ALIGNED GROWTH</div>
          <h4 id={`development-title-${job.id}`}>Build toward {job.role}</h4>
        </div>
        <span className="development-progress">{completedCount} / {allSteps.length} complete</span>
      </div>
      <p className="development-intro">
        {plan.resumeProvided
          ? `${plan.evidencedRequired} of ${plan.totalRequired} required criteria are mentioned in your resume. Your ${job.qualification}% match score is unchanged by checklist progress.`
          : `Upload a resume to personalize evidence checks. Your ${job.qualification}% match score is unchanged by checklist progress.`}
      </p>

      <div className="development-groups">
        <section className="development-group" aria-labelledby={`required-title-${job.id}`}>
          <div className="development-group-heading">
            <h5 id={`required-title-${job.id}`}>Required qualifications</h5>
            <span>{plan.evidencedRequired}/{plan.totalRequired} evidenced</span>
          </div>
          {plan.required.length ? (
            <>
              <p className="development-group-note">Not evidenced in the uploaded resume yet — this is not a conclusion about your actual experience.</p>
              <ul className="development-list">
                {plan.required.map((step) => (
                  <StepRow key={step.id} jobId={job.id} step={step} required completed={completedSteps.has(step.id)} busy={savingStepId !== null} onToggle={(id) => void toggleStep(id)} />
                ))}
              </ul>
            </>
          ) : (
            <p className="development-group-note">{plan.resumeProvided ? 'Every required criterion has a mention in the resume. Review the original role brief and make sure each mention is backed by a specific example.' : 'Add a resume to check which required criteria it already documents.'}</p>
          )}
        </section>

        <section className="development-group" aria-labelledby={`optional-title-${job.id}`}>
          <div className="development-group-heading">
            <h5 id={`optional-title-${job.id}`}>Optional ways to stand out</h5>
            <span>Recommended for every match</span>
          </div>
          <ul className="development-list">
            {plan.optional.map((step) => (
              <StepRow key={step.id} jobId={job.id} step={step} required={false} completed={completedSteps.has(step.id)} busy={savingStepId !== null} onToggle={(id) => void toggleStep(id)} />
            ))}
          </ul>
        </section>
      </div>

      {error && <p role="alert" className="development-error">{error}</p>}
      <p className="development-disclaimer">A completed step does not increase a match score or guarantee an interview. Scores change only after the matching system verifies updated qualifications.</p>
    </section>
  )
}
