import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { user } from './schema'

/**
 * Anyone can sign up with an address that is not theirs, so this takes two steps:
 * 1. pnpm exec tsx --env-file=.env server/database/make-admin.ts someone@example.com
 *    shows the account. Check the name and date with its owner.
 * 2. The same command with the id it printed makes that account an admin.
 */
const target = process.argv[2]
if (!target) throw new Error('Pass an email to look up, or an account id to promote')

const database = drizzle(process.env.DATABASE_URL!)
const account = { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt, role: user.role }

const isEmail = target.includes('@')
const [found] = isEmail
  ? await database.select(account).from(user).where(eq(user.email, target.toLowerCase()))
  : await database.update(user).set({ role: 'admin' }).where(eq(user.id, target)).returning(account)
await database.$client.end()

if (!found) throw new Error(`No account has that ${isEmail ? 'email' : 'id'}`)
console.warn(isEmail ? 'Is this the right person? Run again with the id to promote them.' : 'Now an admin:', found)
