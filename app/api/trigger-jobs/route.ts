import { getOnboardingProfile } from '@/lib/onboarding-profile'
import { getOnboardingSessionId } from '@/lib/onboarding-session'
import { jobLocationLabel, matchesJobLocation, normalizeWorkflowJobs, parseJobSearchLocation } from '@/lib/job-location'

const radiusByScope = { '25km': 25, '50km': 50, '100km': 100 } as const

export async function POST(request: Request) {
  const webhookUrl = process.env.N8N_WEBHOOK_URL
  if (!webhookUrl) {
    return Response.json({ error: 'n8n webhook URL is not configured' }, { status: 500 })
  }

  let input: unknown
  try {
    input = await request.json()
  } catch {
    input = null
  }

  const requestLocation = typeof input === 'object' && input !== null
    ? parseJobSearchLocation((input as Record<string, unknown>).location)
    : null
  const [profile, profileId] = await Promise.all([
    getOnboardingProfile(),
    getOnboardingSessionId(),
  ])
  const location = requestLocation ?? profile?.jobSearchLocation
  if (!location) {
    return Response.json({ error: 'Choose and save a job-search location before starting a search.' }, { status: 400 })
  }

  const payload = {
    source: 'vercel',
    action: 'manual-job-search',
    profileId,
    location: {
      ...location,
      label: jobLocationLabel(location),
      radiusKm: radiusByScope[location.scope as keyof typeof radiusByScope] ?? null,
      center: location.latitude !== undefined && location.longitude !== undefined
        ? { latitude: location.latitude, longitude: location.longitude }
        : null,
      includeRemote: location.scope === 'remote',
      searchArea: location.scope === 'remote'
        ? 'remote-only'
        : location.scope === 'province'
          ? 'entire-province-or-state'
          : location.scope === 'country'
            ? 'entire-country'
            : location.scope === 'current'
              ? 'current-city-or-region'
              : `within-${radiusByScope[location.scope as keyof typeof radiusByScope]}-km`,
      instructions: 'Return only job listings inside the selected location and search area. Do not include remote listings unless the selected scope is remote. Return the actual location and numeric latitude and longitude for each job whenever available.',
    },
    candidate: {
      roles: profile?.roles ?? [],
      skills: [...new Set([...(profile?.resumeSkills ?? []), ...(profile?.loves ?? [])])],
      dislikes: profile?.dislikes ?? [],
      workStyle: profile?.workStyle ?? 'Remote',
      companySize: profile?.companySize ?? 'Mid-size',
    },
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    })

    if (!response.ok) {
      return Response.json({ error: 'Could not trigger n8n workflow' }, { status: 502 })
    }

    const responseText = await response.text()
    let workflowResponse: unknown = null
    if (responseText) {
      try {
        workflowResponse = JSON.parse(responseText)
      } catch {
        workflowResponse = null
      }
    }

    const normalizedJobs = normalizeWorkflowJobs(workflowResponse)
    const matchingJobs = normalizedJobs.filter((job) => matchesJobLocation(job.location, location, job))

    return Response.json({
      success: true,
      message: `Job search started for ${payload.location.label}`,
      locationLabel: payload.location.label,
      jobs: matchingJobs,
      jobsReceived: normalizedJobs.length,
    })
  } catch {
    return Response.json({ error: 'Could not connect to n8n' }, { status: 502 })
  }
}
