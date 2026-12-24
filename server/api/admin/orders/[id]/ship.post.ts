import { idSchema, shipSchema } from '#shared/schemas/admin'
import { markShipped } from '../../../../services/admin-orders'
import { sendShippedEmail } from '../../../../services/email'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const { trackingUrl } = await readInput(event, shipSchema)
  const order = await markShipped(await useDatabase(event), id, trackingUrl)
  if (!order) throw createError({ statusCode: 409, message: 'Only a paid order can be marked shipped, and this one has changed.' })
  sendShippedEmail(event, order)
  return { shipped: true }
})
