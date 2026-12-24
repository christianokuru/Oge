import { orderFilterSchema } from '#shared/schemas/admin'
import { listOrders } from '../../../services/admin-orders'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const filter = await getValidatedQuery(event, orderFilterSchema.parse)
  return listOrders(await useDatabase(event), filter)
})
