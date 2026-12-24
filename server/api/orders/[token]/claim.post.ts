import { claimOrder } from '../../../services/orders'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const result = await claimOrder(await useDatabase(event), getRouterParam(event, 'token')!, user.id)
  if (result === 'missing') throw createError({ statusCode: 404, message: 'We could not find that order' })
  if (result === 'taken') throw createError({ statusCode: 409, message: 'That order is already saved to another account' })
  return sendNoContent(event)
})
