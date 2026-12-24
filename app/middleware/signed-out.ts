export default defineNuxtRouteMiddleware(async () => {
  const { data: session } = await useSession()
  if (session.value) return navigateTo('/account')
})
