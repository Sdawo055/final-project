import type { OnboardingAnswers } from '@/lib/onboarding-types'
import { jobs, type Job, type JobRequirement } from '@/lib/vettedstack-data'

export type DevelopmentStep = {
  id: string
  title: string
  description: string
  why: string
  resourceLabel: string
  resourceUrl: string
  certification?: { label: string; url: string }
}

export type JobDevelopmentPlan = {
  required: DevelopmentStep[]
  optional: DevelopmentStep[]
  evidencedRequired: number
  totalRequired: number
  evidencedSkills: string[]
  unmentionedSkills: string[]
  resumeProvided: boolean
}

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function hasEvidence(text: string, requirement: JobRequirement) {
  return requirement.evidenceTerms.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, 'i').test(text)
  })
}

export function extractResumeSkills(text: string) {
  const normalizedText = text.normalize('NFKC')
  const requirements = jobs.flatMap((job) => [...job.requiredQualifications, ...job.preferredQualifications])
  return [...new Set(requirements.filter((requirement) => hasEvidence(normalizedText, requirement)).map((requirement) => requirement.name))]
}

function requirementStep(job: Job, requirement: JobRequirement, category: 'required' | 'preferred'): DevelopmentStep {
  const isRequired = category === 'required'
  const categoryName = isRequired ? 'required' : 'preferred'
  const roleContext = `${job.role} opening at ${job.company}`

  return {
    id: `${job.id}:${categoryName}:${slug(requirement.name)}`,
    title: `${isRequired ? 'Build evidence for' : 'Strengthen'} ${requirement.name}`,
    description: `Start with ${requirement.resourceLabel}, then ${requirement.projectBrief} Publish a short README with the decisions you made and tests or results that demonstrate the work.`,
    why: `${requirement.relevance} This is ${isRequired ? 'listed as required' : 'listed as preferred'} for the ${roleContext}.`,
    resourceLabel: requirement.resourceLabel,
    resourceUrl: requirement.resourceUrl,
    ...(requirement.certification ? { certification: requirement.certification } : {}),
  }
}

export function buildJobDevelopmentPlan(job: Job, profile: OnboardingAnswers | null): JobDevelopmentPlan {
  const resumeText = profile?.resumeText?.normalize('NFKC') ?? ''
  const evidenceText = `${resumeText}\n${profile?.resumeSkills?.join('\n') ?? ''}`
  const allRequirements = [...job.requiredQualifications, ...job.preferredQualifications]
  const evidencedRequirements = job.requiredQualifications.filter((requirement) => hasEvidence(evidenceText, requirement))
  const evidencedSkills = [...new Set(allRequirements.filter((requirement) => hasEvidence(evidenceText, requirement)).map((requirement) => requirement.name))]
  const unmentionedSkills = [...new Set(allRequirements.filter((requirement) => !hasEvidence(evidenceText, requirement)).map((requirement) => requirement.name))]
  const missingRequired = job.requiredQualifications.filter((requirement) => !hasEvidence(evidenceText, requirement))
  const missingPreferred = job.preferredQualifications.filter((requirement) => !hasEvidence(evidenceText, requirement))
  const firstRequired = job.requiredQualifications.slice(0, 2).map((requirement) => requirement.name)
  const preferredInterest = profile?.loves.find((interest) =>
    [...job.requiredQualifications, ...job.preferredQualifications].some((requirement) =>
      requirement.evidenceTerms.some((term) => term.toLowerCase() === interest.toLowerCase()),
    ),
  )
  const projectStack = [...new Set([...firstRequired, ...(preferredInterest ? [preferredInterest] : [])])].join(' + ')
  const targetRole = profile?.roles[0] ? `${job.role} (${profile.roles[0]} path)` : job.role

  const optional: DevelopmentStep[] = missingPreferred.map((requirement) => requirementStep(job, requirement, 'preferred'))
  optional.push(
    {
      id: `${job.id}:growth:project`,
      title: `Publish a focused ${job.role} case study`,
      description: `Build a small, working project around ${projectStack || job.role}. Include a deployed demo, accessible UI or API examples where relevant, automated tests, and a README that explains trade-offs.`,
      why: `The role description emphasizes ${job.description.toLowerCase()} A concise project lets reviewers inspect how you apply that work, beyond a keyword match.`,
      resourceLabel: 'GitHub project ideas',
      resourceUrl: 'https://github.com/topics/good-first-issue',
    },
    {
      id: `${job.id}:growth:resume`,
      title: `Make your resume evidence easy to verify`,
      description: `Choose two relevant experience bullets for ${targetRole}. Add the problem, your specific contribution, and a truthful result or metric; link each bullet to a project, pull request, or public artifact when possible.`,
      why: `The ${job.role} description values ${job.requiredQualifications.slice(0, 2).map((requirement) => requirement.name).join(' and ')}. Clear examples help a reviewer connect your experience to those criteria.`,
      resourceLabel: 'Harvard resume and cover-letter guide',
      resourceUrl: 'https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/',
    },
    {
      id: `${job.id}:growth:experience`,
      title: `Create one new proof point in a real team setting`,
      description: `Take on a small open-source issue, cross-functional project, or production improvement related to ${job.requiredQualifications[0]?.name ?? job.role}. Ask a teammate or maintainer to review the result and record the feedback and outcome.`,
      why: `The role brief describes work that is delivered with other people. A reviewed contribution demonstrates collaboration and follow-through, not just familiarity with a tool.`,
      resourceLabel: 'GitHub good-first-issue guide',
      resourceUrl: 'https://docs.github.com/en/get-started/quickstart/contributing-to-projects',
    },
  )

  return {
    required: missingRequired.map((requirement) => requirementStep(job, requirement, 'required')),
    optional,
    evidencedRequired: evidencedRequirements.length,
    totalRequired: job.requiredQualifications.length,
    evidencedSkills,
    unmentionedSkills,
    resumeProvided: Boolean(resumeText.trim()),
  }
}
