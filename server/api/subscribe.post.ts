import { subscribeSchema } from '#shared/schemas/subscribe'
import { subscribe } from '../services/subscribers'

export default defineEventHandler(async (event) => {
  await limitRequests(event, 'FORM_LIMIT', 'subscribe')
  const { email, productSlug } = await readInput(event, subscribeSchema)
  const subscribed = await subscribe(await useDatabase(event), email, productSlug)
  if (!subscribed) throw createError({ statusCode: 404, message: 'We no longer sell that one' })
  return { subscribed }
})
