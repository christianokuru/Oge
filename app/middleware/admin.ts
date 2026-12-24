/**
 * Sends guests to sign in and customers to their own account. Every admin route checks the role itself.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const { data: session } = await authClient.getSession()
  if (!session) return navigateTo({ path: '/account/sign-in', query: { next: to.fullPath } })
  if (session.user.role !== 'admin') return navigateTo('/account')
})
