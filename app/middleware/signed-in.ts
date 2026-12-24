/** Saves a wasted visit. The API checks the session itself. */
export default defineNuxtRouteMiddleware(async (to) => {
  const { data: session } = await useSession()
  if (!session.value) return navigateTo({ path: '/account/sign-in', query: { next: to.fullPath } })
})
