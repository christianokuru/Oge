import type { H3Event } from 'h3'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from '../database/schema'

function connect(connectionString: string) {
  return drizzle({ client: new pg.Client({ connectionString }), schema })
}

export type Database = ReturnType<typeof connect>

/**
 * One connection per request, opened on first use. Workers cannot share sockets
 * between requests; Hyperdrive keeps the real pool and closes idle clients.
 */
export async function useDatabase(event: H3Event): Promise<Database> {
  event.context.database ??= open(event)
  return event.context.database
}

/** Takes the connection off the event first, so a second call finds nothing to close. */
export async function closeDatabase(event: H3Event) {
  const opened = event.context.database
  if (!opened) return
  event.context.database = undefined
  await Promise.allSettled(event.context.background ?? [])
  const database = await opened.catch(() => undefined)
  await database?.$client.end()
}

async function open(event: H3Event): Promise<Database> {
  const env = event.context.cloudflare?.env
  const url = env?.HYPERDRIVE?.connectionString ?? env?.DATABASE_URL ?? process.env.DATABASE_URL
  if (!url) throw new Error('No database configured: bind HYPERDRIVE or set DATABASE_URL')
  const database = connect(url)
  await database.$client.connect()
  return database
}
