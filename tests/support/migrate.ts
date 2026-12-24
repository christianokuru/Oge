import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import type { TestProject } from 'vitest/node'

/** Rebuilds the test database from the real migrations. */
export default async function (project: TestProject) {
  const database = drizzle(project.config.env.DATABASE_URL!)
  await database.execute('drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public')
  await migrate(database, { migrationsFolder: 'server/database/migrations' })
  await database.$client.end()
}
