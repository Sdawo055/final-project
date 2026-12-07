'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { ArrowRight, BadgeCheck, Check, Code2, FileUp, Heart, Laptop, LoaderCircle, MapPin, Sparkles, Target, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { saveOnboardingProfile } from '@/app/actions/onboarding'
import { dislikeOptions, roleOptions, techOptions } from '@/lib/vettedstack-data'
import type { OnboardingAnswers } from '@/lib/onboarding-types'

const steps = ['Profile & resume', 'Roles & technology', 'Dealbreakers', 'Work style']
const workStyles = ['Remote', 'Hybrid', 'On-site']
const companySizes = ['Startup', 'Mid-size', 'Enterprise']

export function OnboardingView({ initialProfile }: { initialProfile: OnboardingAnswers | null }) {
  const router = useRouter()
  const uploadRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(0)
  const [fileName, setFileName] = useState(initialProfile?.resumeFilename ?? '')
  const [username, setUsername] = useState(initialProfile?.githubUsername ?? '')
  const [roles, setRoles] = useState<string[]>(initialProfile?.roles ?? ['Frontend', 'Full-Stack'])
  const [loves, setLoves] = useState<string[]>(initialProfile?.loves ?? ['React', 'TypeScript'])
  const [dislikes, setDislikes] = useState<string[]>(initialProfile?.dislikes ?? [])
  const [workStyle, setWorkStyle] = useState(initialProfile?.workStyle ?? 'Remote')
  const [companySize, setCompanySize] = useState(initialProfile?.companySize ?? 'Mid-size')
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [uploadMessage, setUploadMessage] = useState('')
  const [error, setError] = useState('')

  function toggle(value: string, current: string[], update: (values: string[]) => void) {
    update(current.includes(value) ? current.filter((item) => item !== value) : [...current, value])
  }

  async function handleResumeSelection(file: File | undefined) {
    if (!file) return
    setUploadError('')
    setUploadMessage('')

    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Resume files must be 4 MB or smaller.')
      if (uploadRef.current) uploadRef.current.value = ''
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('resume', file)
      const response = await fetch('/api/resume', { method: 'POST', body: formData })
      const result = await response.json() as { filename?: string; charactersRead?: number; recognizedSkills?: string[]; error?: string }
      if (!response.ok) throw new Error(result.error || 'We could not read this resume. Please try another file.')

      setFileName(result.filename ?? file.name)
      const skillCount = result.recognizedSkills?.length ?? 0
      setUploadMessage(`Resume read: ${result.charactersRead?.toLocaleString() ?? 0} characters${skillCount ? `, with ${skillCount} role-related skills detected` : ''}.`)
    } catch (caught) {
      setUploadError(caught instanceof Error ? caught.message : 'We could not read this resume. Please try another file.')
    } finally {
      setUploading(false)
      if (uploadRef.current) uploadRef.current.value = ''
    }
  }

  async function finish() {
    setBusy(true)
    setError('')
    try {
      await saveOnboardingProfile({ resumeFilename: fileName, githubUsername: username, roles, loves, dislikes, workStyle, companySize })
      router.push('/jobs')
    } catch {
      setError('We couldn’t save your calibration just yet. Please try again.')
      setBusy(false)
    }
  }

  function skip() {
    if (step === 0) { setFileName(''); setUsername('') }
    if (step === 1) { setRoles([]); setLoves([]) }
    if (step === 2) setDislikes([])
    if (step === 3) { void finish(); return }
    setStep((current) => Math.min(3, current + 1))
  }

  const toggleCard = (value: string, selected: string, onSelect: (item: string) => void, Icon: typeof Laptop) => (
    <button key={value} type="button" onClick={() => onSelect(value)} aria-pressed={selected === value} className={`selection-card ${selected === value ? 'selection-card-active' : ''}`}>
      <Icon size={17} /><span>{value}</span>{selected === value && <Check size={15} className="ml-auto" />}
    </button>
  )

  return (
    <main className="calibration-page">
      <div className="calibration-intro">
        <div className="eyebrow"><Sparkles size={13} /> A BETTER FIT STARTS HERE</div>
        <h1>Find work that<br /><em>feels like you.</em></h1>
        <p>Tell us what you’re good at and what you’re looking for. We’ll match you with roles worth your time.</p>
        <div className="editorial-note"><span className="editorial-rule" /><p>Thoughtful matches begin with a little context. This takes about two minutes, and you can skip anything you’d rather not share.</p></div>
      </div>

      <section className="calibration-card" aria-labelledby="calibration-heading">
        <div className="wizard-topline"><span>YOUR CALIBRATION</span><span>0{step + 1} <span className="muted">/ 04</span></span></div>
        <div className="progress-track" aria-label={`Step ${step + 1} of 4`}><span style={{ width: `${((step + 1) / 4) * 100}%` }} /></div>
        <nav className="wizard-steps" aria-label="Calibration progress">{steps.map((label, index) => <div key={label} className={`wizard-step ${index === step ? 'is-current' : ''} ${index < step ? 'is-complete' : ''}`}><span>{index < step ? <Check size={12} /> : `0${index + 1}`}</span><span className="wizard-step-label">{label}</span></div>)}</nav>
        <div className="wizard-heading"><div className="eyebrow">STEP {step + 1} OF 4</div><h2 id="calibration-heading">{['Start with the basics', 'What kind of work do you love?', 'Anything you’d rather avoid?', 'Your ideal work setup'][step]}</h2><p>{['A resume and a GitHub profile help us understand your experience. Both are optional.', 'Choose roles and technologies that feel like a good next step.', 'We’ll keep roles with these dealbreakers out of your way.', 'Choose the setting and team size where you do your best work.'][step]}</p></div>

        {step === 0 && <div className="wizard-fields"><div><label className="field-label">Resume <span>OPTIONAL</span></label><button type="button" onClick={() => uploadRef.current?.click()} disabled={uploading || busy} className="upload-zone" aria-label="Choose a resume file"><span className="upload-icon">{uploading ? <LoaderCircle size={19} className="animate-spin" /> : <FileUp size={19} />}</span><span className="upload-title">{uploading ? 'Reading your resume…' : fileName || 'Upload your resume'}</span><span className="upload-caption">PDF, DOC, DOCX, TXT, RTF, or ODT · Max 4 MB</span><span className="upload-browse">{uploading ? 'Please wait' : 'Choose a file'}</span></button><input ref={uploadRef} type="file" accept="application/pdf,.pdf,application/msword,.doc,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx,text/plain,.txt,application/rtf,.rtf,application/vnd.oasis.opendocument.text,.odt" className="sr-only" aria-label="Resume file" onChange={(event) => void handleResumeSelection(event.target.files?.[0])} />{uploadError && <p role="alert" className="upload-error">{uploadError}</p>}{uploadMessage && <p role="status" className="upload-success">{uploadMessage}</p>}</div><div><label className="field-label" htmlFor="github-username">GitHub username <span>OPTIONAL</span></label><div className="input-shell"><Code2 size={15} /><span>github.com/</span><input id="github-username" value={username} onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39))} placeholder="your-username" autoComplete="off" /></div><p className="field-hint"><BadgeCheck size={13} /> Public repositories only. We never run your code.</p></div></div>}

        {step === 1 && <div className="wizard-fields"><fieldset><legend className="field-label">Roles you’re interested in <span>CHOOSE ANY</span></legend><div className="choice-grid">{roleOptions.map((role) => <button type="button" key={role} onClick={() => toggle(role, roles, setRoles)} aria-pressed={roles.includes(role)} className={`choice-chip ${roles.includes(role) ? 'choice-chip-active' : ''}`}>{roles.includes(role) && <Check size={13} />}{role}</button>)}</div></fieldset><fieldset><legend className="field-label">Technologies you enjoy <span>CHOOSE ANY</span></legend><div className="choice-grid">{techOptions.map((tech) => <button type="button" key={tech} onClick={() => toggle(tech, loves, setLoves)} aria-pressed={loves.includes(tech)} className={`choice-chip ${loves.includes(tech) ? 'choice-chip-active' : ''}`}>{loves.includes(tech) && <Check size={13} />}{tech}</button>)}</div></fieldset></div>}

        {step === 2 && <fieldset className="wizard-fields"><legend className="field-label">Dealbreakers and technologies to avoid <span>OPTIONAL</span></legend><p className="field-hint plain-hint">We’ll down-rank jobs that lean heavily on these.</p><div className="choice-grid">{dislikeOptions.map((item) => <button type="button" key={item} onClick={() => toggle(item, dislikes, setDislikes)} aria-pressed={dislikes.includes(item)} className={`choice-chip ${dislikes.includes(item) ? 'choice-chip-negative' : ''}`}>{dislikes.includes(item) && <Heart size={13} />}{item}</button>)}</div></fieldset>}

        {step === 3 && <div className="wizard-fields"><fieldset><legend className="field-label">Work arrangement</legend><div className="selection-grid">{workStyles.map((item) => toggleCard(item, workStyle, setWorkStyle, item === 'Remote' ? Laptop : item === 'Hybrid' ? MapPin : Target))}</div></fieldset><fieldset><legend className="field-label">Company size</legend><div className="selection-grid">{companySizes.map((item) => toggleCard(item, companySize, setCompanySize, Users))}</div></fieldset></div>}

        {error && <p role="alert" className="form-error">{error}</p>}
        <div className="wizard-footer"><button type="button" className="back-link" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0 || busy || uploading}>Back</button><div className="wizard-actions"><button type="button" className="skip-link" onClick={skip} disabled={busy || uploading}>Skip this step <span aria-hidden="true">→</span></button>{step < 3 ? <Button type="button" onClick={() => setStep((current) => Math.min(3, current + 1))} disabled={uploading} className="action-button">Continue <ArrowRight data-icon="inline-end" /></Button> : <Button type="button" onClick={() => void finish()} disabled={busy || uploading} className="action-button">{busy ? 'Saving…' : 'Find my job matches'} {!busy && <ArrowRight data-icon="inline-end" />}</Button>}</div></div>
        <p className="privacy-note"><BadgeCheck size={13} /> Your profile stays private and editable.</p>
      </section>
      <Link href="/jobs" className="calibration-footlink">Already calibrated? <span>Explore job matches <ArrowRight size={13} /></span></Link>
    </main>
  )
}
