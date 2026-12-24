import type { H3Event } from 'h3'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { betterAuth } from 'better-auth/minimal'
import { profileSchema } from '#shared/schemas/account'
import * as schema from '../database/schema'
import type { Database } from './db'

interface AuthConfig {
  siteUrl: string
  secret: string
}

export function createAuth(database: Database, { siteUrl, secret }: AuthConfig) {
  return betterAuth({
    appName: 'Ogè',
    // An https address also makes every cookie Secure.
    baseURL: siteUrl,
    secret,
    database: drizzleAdapter(database, { provider: 'pg', schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    user: {
      additionalFields: {
        role: { type: ['customer', 'admin'], defaultValue: 'customer', input: false }
      }
    },
    hooks: {
      before: createAuthMiddleware(async ({ path, body }) => {
        if (path !== '/sign-up/email' && path !== '/update-user') return
        const { error } = profileSchema.safeParse(body)
        if (error) throw new APIError('BAD_REQUEST', { message: error.issues[0]!.message })
      })
    },
    // Unexpected errors go to the Nitro error hook, which logs them without customer details.
    onAPIError: { throw: true },
    logger: { log: logWithoutValues },
    rateLimit: {
      enabled: !import.meta.dev,
      storage: 'database',
      // Many customers share one mobile network address, so allow a few of them at once.
      customRules: {
        '/sign-in/email': { window: 60, max: 10 },
        '/sign-up/email': { window: 60, max: 5 }
      }
    },
    advanced: { ipAddress: { ipAddressHeaders: ['cf-connecting-ip'] } }
  })
}

function logWithoutValues(_level: string, message: string, ...details: unknown[]) {
  console.error('Better Auth:', String(message).split('\nparams:')[0], ...details.map(describeError))
}

export async function useAuth(event: H3Event) {
  const { betterAuthSecret: secret, public: { siteUrl } } = useRuntimeConfig(event)
  if (!secret) throw new Error('NUXT_BETTER_AUTH_SECRET is not set')
  return createAuth(await useDatabase(event), { siteUrl, secret })
}

export async function getUser(event: H3Event) {
  const auth = await useAuth(event)
  // Only /api/auth/get-session extends a session, because only it can renew the cookie as well.
  const session = await auth.api.getSession({ headers: event.headers, query: { disableRefresh: true } })
  return session?.user ?? null
}

export async function requireUser(event: H3Event) {
  const user = await getUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Sign in to continue' })
  return user
}

export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event)
  if (user.role !== 'admin') throw createError({ statusCode: 403, message: 'This page is for shop staff' })
  return user
}
