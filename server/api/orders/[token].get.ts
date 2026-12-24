import { getOrderByToken } from '../../services/orders'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const order = await getOrderByToken(await useDatabase(event), getRouterParam(event, 'token')!)
  if (!order) throw createError({ statusCode: 404, message: 'We could not find that order' })
  return order
})
