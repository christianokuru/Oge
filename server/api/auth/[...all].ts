export default defineEventHandler(async (event) => {
  const auth = await useAuth(event)
  return auth.handler(toWebRequest(event))
})
