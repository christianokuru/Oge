import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { user } from './schema'

/** Usage: pnpm exec tsx --env-file=.env server/database/make-admin.ts someone@example.com */
const email = process.argv[2]?.toLowerCase()
if (!email) throw new Error('Pass the email of an existing account')

const database = drizzle(process.env.DATABASE_URL!)
const promoted = await database
  .update(user)
  .set({ role: 'admin' })
  .where(eq(user.email, email))
  .returning({ id: user.id })
await database.$client.end()

if (!promoted.length) throw new Error('No account has that email')
console.warn(`${email} is now an admin`)
