'use client'

import { useState } from 'react'
import { Crosshair, MapPin, Save } from 'lucide-react'
import { saveJobSearchLocation } from '@/app/actions/onboarding'
import type { JobLocationScope, JobSearchLocation } from '@/lib/job-location'

const scopes: { value: JobLocationScope; label: string }[] = [
  { value: 'current', label: 'Current location' },
  { value: '25km', label: 'Within 25 km' },
  { value: '50km', label: 'Within 50 km' },
  { value: '100km', label: 'Within 100 km' },
  { value: 'province', label: 'Entire province / state' },
  { value: 'country', label: 'Entire country' },
  { value: 'remote', label: 'Remote jobs' },
]

type Props = {
  value: JobSearchLocation
  onChange: (location: JobSearchLocation) => void
}

export function JobLocationSettings({ value, onChange }: Props) {
  const [isLocating, setIsLocating] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [hasError, setHasError] = useState(false)

  function updateLocation(next: Partial<JobSearchLocation>) {
    onChange({ ...value, ...next })
    setMessage('')
  }

  async function useCurrentLocation() {
    setMessage('')
    setHasError(false)
    if (!navigator.geolocation) {
      setHasError(true)
      setMessage('Location access is not available here. Enter a city, region, country, or postal code instead.')
      return
    }

    setIsLocating(true)
    try {
      const coordinates = await new Promise<GeolocationCoordinates>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (position) => resolve(position.coords),
          (error) => reject(error),
          { enableHighAccuracy: false, maximumAge: 300000, timeout: 12000 },
        )
      })
      const response = await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: coordinates.latitude, longitude: coordinates.longitude }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Could not identify your current area.')

      const nextLocation: JobSearchLocation = {
        ...value,
        scope: 'current',
        query: data.label,
        city: data.city || undefined,
        region: data.region || undefined,
        country: data.country || undefined,
        postalCode: data.postalCode || undefined,
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      }
      onChange(nextLocation)
      setMessage(`${data.label} found. Save this location to use it for future searches.`)
    } catch (error) {
      setHasError(true)
      setMessage(error instanceof Error && error.name === 'GeolocationPositionError'
        ? 'Location permission was denied or unavailable. Enter a city, region, country, or postal code instead.'
        : error instanceof Error ? error.message : 'Could not determine your location. Enter it manually instead.')
    } finally {
      setIsLocating(false)
    }
  }

  async function saveLocation() {
    setMessage('')
    setHasError(false)
    setIsSaving(true)
    try {
      const savedLocation = await saveJobSearchLocation(value)
      onChange(savedLocation)
      setMessage('Search location saved for future job searches.')
    } catch (error) {
      setHasError(true)
      setMessage(error instanceof Error ? error.message : 'Could not save this location. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="job-location-panel" aria-labelledby="job-location-heading">
      <div className="job-location-intro">
        <div className="job-location-icon" aria-hidden="true"><MapPin size={17} /></div>
        <div>
          <p className="eyebrow">YOUR SEARCH AREA</p>
          <h2 id="job-location-heading">Find work near you</h2>
          <p>Choose your region and search range. Local searches show only jobs in your selected area; choose Remote jobs to see remote-only roles.</p>
        </div>
      </div>
      <div className="job-location-fields">
        <label className="job-location-field">
          <span>Location</span>
          <input
            aria-label="City, region, country, or postal code"
            autoComplete="street-address"
            value={value.query}
            onChange={(event) => updateLocation({ query: event.target.value, city: undefined, region: undefined, country: undefined, postalCode: undefined, latitude: undefined, longitude: undefined })}
            placeholder="City, province/state, country, or ZIP/postal code"
            disabled={value.scope === 'remote'}
          />
        </label>
        <label className="job-location-field job-location-scope">
          <span>Search range</span>
          <select
            aria-label="Job search area"
            value={value.scope}
            onChange={(event) => updateLocation({ scope: event.target.value as JobLocationScope })}
          >
            {scopes.map((scope) => <option key={scope.value} value={scope.value}>{scope.label}</option>)}
          </select>
        </label>
        <button type="button" className="job-location-action job-location-current" onClick={useCurrentLocation} disabled={isLocating || isSaving || value.scope === 'remote'}>
          <Crosshair size={14} />{isLocating ? 'Finding you…' : 'Use current location'}
        </button>
        <button type="button" className="job-location-action job-location-save" onClick={saveLocation} disabled={isSaving || isLocating}>
          <Save size={14} />{isSaving ? 'Saving…' : 'Save location'}
        </button>
      </div>
      {message && <p className={`job-location-message ${hasError ? 'is-error' : ''}`} role={hasError ? 'alert' : 'status'}>{message}</p>}
      <p className="job-location-privacy">Browser location is only used after you choose it. OpenStreetMap provides the city/region lookup.</p>
    </section>
  )
}
