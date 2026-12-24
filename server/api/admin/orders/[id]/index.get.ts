import { idSchema } from '#shared/schemas/admin'
import { getOrder } from '../../../../services/admin-orders'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const live = useRuntimeConfig(event).stripeSecretKey.includes('_live_')
  const order = await getOrder(await useDatabase(event), id, `https://dashboard.stripe.com${live ? '' : '/test'}`)
  if (!order) throw createError({ statusCode: 404, message: 'There is no such order.' })
  return order
})
