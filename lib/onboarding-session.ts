import 'server-only'
import { randomUUID } from 'node:crypto'
import { cookies } from 'next/headers'

const profileCookie = 'vettedstack_profile_id'
const profileIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function getOnboardingSessionId(createIfMissing = false) {
  const cookieStore = await cookies()
  const existingId = cookieStore.get(profileCookie)?.value

  if (existingId && profileIdPattern.test(existingId)) {
    return existingId
  }

  if (!createIfMissing) {
    return null
  }

  const sessionId = randomUUID()
  cookieStore.set(profileCookie, sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 180,
  })

  return sessionId
}
