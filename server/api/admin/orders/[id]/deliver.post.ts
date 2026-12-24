import { idSchema } from '#shared/schemas/admin'
import { markDelivered } from '../../../../services/admin-orders'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const order = await markDelivered(await useDatabase(event), id)
  if (!order) throw createError({ statusCode: 409, message: 'Only a shipped order can be marked delivered, and this one has changed.' })
  return { delivered: true }
})
