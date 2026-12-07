export const jobLocationScopes = ['current', '25km', '50km', '100km', 'province', 'country', 'remote'] as const

export type JobLocationScope = (typeof jobLocationScopes)[number]

export type JobSearchLocation = {
  scope: JobLocationScope
  query: string
  city?: string
  region?: string
  country?: string
  postalCode?: string
  latitude?: number
  longitude?: number
}

export type WorkflowJob = {
  id: string
  role: string
  company: string
  location: string
  salary?: string
  description?: string
  url?: string
  latitude?: number
  longitude?: number
}

const scopeSet = new Set<string>(jobLocationScopes)

function cleanText(value: unknown, maxLength = 180) {
  return typeof value === 'string'
    ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, maxLength)
    : ''
}

export function parseJobSearchLocation(value: unknown): JobSearchLocation | null {
  if (typeof value !== 'object' || value === null) return null

  const input = value as Record<string, unknown>
  if (typeof input.scope !== 'string' || !scopeSet.has(input.scope)) return null

  const latitude = typeof input.latitude === 'number' && Number.isFinite(input.latitude) && input.latitude >= -90 && input.latitude <= 90
    ? input.latitude
    : undefined
  const longitude = typeof input.longitude === 'number' && Number.isFinite(input.longitude) && input.longitude >= -180 && input.longitude <= 180
    ? input.longitude
    : undefined
  const query = cleanText(input.query)
  const location: JobSearchLocation = {
    scope: input.scope as JobLocationScope,
    query,
    city: cleanText(input.city, 100) || undefined,
    region: cleanText(input.region, 100) || undefined,
    country: cleanText(input.country, 100) || undefined,
    postalCode: cleanText(input.postalCode, 24) || undefined,
    ...(latitude !== undefined && longitude !== undefined ? { latitude, longitude } : {}),
  }

  if (location.scope !== 'remote' && !location.query && !location.city && !location.region && !location.country && location.latitude === undefined) {
    return null
  }

  return location
}

export function jobLocationLabel(location: JobSearchLocation) {
  if (location.scope === 'remote') return 'Remote jobs'
  return [location.city, location.region, location.country].filter(Boolean).join(', ') || location.query || 'Your selected area'
}

function normalize(value: string) {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim()
}

function isRemoteListing(location: string) {
  return /\bremote\b/i.test(location)
}

function kilometersBetween(firstLatitude: number, firstLongitude: number, secondLatitude: number, secondLongitude: number) {
  const radians = (degrees: number) => degrees * Math.PI / 180
  const latitudeDelta = radians(secondLatitude - firstLatitude)
  const longitudeDelta = radians(secondLongitude - firstLongitude)
  const arc = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(radians(firstLatitude)) * Math.cos(radians(secondLatitude)) * Math.sin(longitudeDelta / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc))
}

export function matchesJobLocation(
  jobLocation: string,
  preference: JobSearchLocation,
  coordinates?: { latitude?: number; longitude?: number },
) {
  if (preference.scope === 'remote') return isRemoteListing(jobLocation)
  if (isRemoteListing(jobLocation)) return false

  const radiusKm = preference.scope === '25km' ? 25 : preference.scope === '50km' ? 50 : preference.scope === '100km' ? 100 : null
  if (radiusKm !== null && preference.latitude !== undefined && preference.longitude !== undefined
    && coordinates?.latitude !== undefined && coordinates.longitude !== undefined) {
    return kilometersBetween(preference.latitude, preference.longitude, coordinates.latitude, coordinates.longitude) <= radiusKm
  }

  const listing = normalize(jobLocation)
  const queryParts = preference.query.split(/[;,]/).map((part) => part.trim()).filter(Boolean)
  const terms = preference.scope === 'province'
    ? [preference.region, ...queryParts.slice(0, 1)]
    : preference.scope === 'country'
      ? [preference.country, ...queryParts.slice(-1)]
      : [preference.city, ...queryParts.slice(0, 1)]

  const candidates = terms.map((term) => normalize(term ?? '')).filter((term) => term.length >= 2)
  return candidates.some((term) => listing.includes(term))
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function firstText(record: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = cleanText(record[key], 1000)
    if (value) return value
  }
  return ''
}

export function normalizeWorkflowJobs(payload: unknown): WorkflowJob[] {
  const root = asRecord(payload)
  const candidates = Array.isArray(payload)
    ? payload
    : Array.isArray(root?.jobs)
      ? root.jobs
      : Array.isArray(root?.results)
        ? root.results
        : Array.isArray(root?.data)
          ? root.data
          : []

  return candidates.flatMap((candidate, index) => {
    const outer = asRecord(candidate)
    const record = asRecord(outer?.json) ?? outer
    if (!record) return []

    const role = firstText(record, ['role', 'title', 'jobTitle', 'position'])
    const company = firstText(record, ['company', 'employer', 'organization', 'companyName'])
    if (!role || !company) return []

    const rawUrl = firstText(record, ['url', 'applyUrl', 'applicationUrl', 'link'])
    let url: string | undefined
    try {
      const parsedUrl = rawUrl ? new URL(rawUrl) : null
      if (parsedUrl?.protocol === 'https:') url = parsedUrl.toString()
    } catch {
      url = undefined
    }

    const latitude = typeof record.latitude === 'number' && Number.isFinite(record.latitude) && record.latitude >= -90 && record.latitude <= 90
      ? record.latitude
      : undefined
    const longitude = typeof record.longitude === 'number' && Number.isFinite(record.longitude) && record.longitude >= -180 && record.longitude <= 180
      ? record.longitude
      : undefined

    return [{
      id: firstText(record, ['id', 'jobId']) || `${company}-${role}-${index}`,
      role,
      company,
      location: firstText(record, ['location', 'city', 'jobLocation']) || 'Location not specified',
      salary: firstText(record, ['salary', 'compensation']) || undefined,
      description: firstText(record, ['description', 'summary', 'details']) || undefined,
      url,
      ...(latitude !== undefined && longitude !== undefined ? { latitude, longitude } : {}),
    }]
  })
}
