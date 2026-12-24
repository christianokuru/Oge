import { createAuthClient } from 'better-auth/vue'
import { inferAdditionalFields } from 'better-auth/client/plugins'

export const authClient = createAuthClient({
  plugins: [inferAdditionalFields({ user: { role: { type: ['customer', 'admin'], input: false } } })]
})

const SESSION_KEY = 'session'

/** Who is signed in, on the server and in the browser. */
export function useSession() {
  return useFetch<typeof authClient.$Infer.Session | null>('/api/auth/get-session', { key: SESSION_KEY })
}

/** Call after signing in, or middleware goes on reading the answer from before. */
export const forgetSession = () => clearNuxtData(SESSION_KEY)

export async function signOut() {
  await authClient.signOut()
  forgetSession()
  await navigateTo('/')
}
