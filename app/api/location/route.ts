type ReverseGeocodeResult = {
  display_name?: string
  address?: {
    city?: string
    town?: string
    village?: string
    municipality?: string
    suburb?: string
    state?: string
    province?: string
    region?: string
    state_district?: string
    county?: string
    country?: string
    postcode?: string
  }
}

export async function POST(request: Request) {
  let input: unknown
  try {
    input = await request.json()
  } catch {
    return Response.json({ error: 'Location coordinates were missing.' }, { status: 400 })
  }

  if (typeof input !== 'object' || input === null) {
    return Response.json({ error: 'Location coordinates were missing.' }, { status: 400 })
  }

  const { latitude, longitude } = input as Record<string, unknown>
  if (typeof latitude !== 'number' || !Number.isFinite(latitude) || latitude < -90 || latitude > 90
    || typeof longitude !== 'number' || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return Response.json({ error: 'The location coordinates were invalid.' }, { status: 400 })
  }

  const url = new URL('https://nominatim.openstreetmap.org/reverse')
  url.searchParams.set('format', 'jsonv2')
  url.searchParams.set('zoom', '10')
  url.searchParams.set('lat', String(latitude))
  url.searchParams.set('lon', String(longitude))

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'VettedStack job-search location lookup',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })
    if (!response.ok) {
      return Response.json({ error: 'The city and region lookup is temporarily unavailable. Enter your location manually.' }, { status: 502 })
    }

    const result = await response.json() as ReverseGeocodeResult
    const address = result.address ?? {}
    const city = address.city ?? address.town ?? address.village ?? address.municipality ?? address.suburb ?? ''
    const region = address.state ?? address.province ?? address.region ?? address.state_district ?? address.county ?? ''
    const country = address.country ?? ''
    const label = [city, region, country].filter(Boolean).join(', ') || result.display_name?.slice(0, 180) || ''

    if (!label) {
      return Response.json({ error: 'A nearby city or region could not be identified. Enter your location manually.' }, { status: 404 })
    }

    return Response.json({ label, city, region, country, postalCode: address.postcode ?? '' })
  } catch {
    return Response.json({ error: 'The location lookup could not be reached. Enter your location manually.' }, { status: 502 })
  }
}
