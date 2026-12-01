import 'server-only'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import * as schema from './schema'

function createDatabase(pool: Pool) {
  return drizzle(pool, { schema })
}

type Database = ReturnType<typeof createDatabase>

const globalForDb = globalThis as typeof globalThis & {
  onboardingPool?: Pool
  onboardingDb?: Database
}

export function getDb(): Database {
  if (globalForDb.onboardingDb) {
    return globalForDb.onboardingDb
  }

  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL is required to save onboarding profiles.')
  }

  const pool = globalForDb.onboardingPool ?? new Pool({ connectionString })
  globalForDb.onboardingPool = pool
  globalForDb.onboardingDb = createDatabase(pool)

  return globalForDb.onboardingDb
}
