import { listAccountOrders } from '../../services/orders'

export default defineEventHandler(async (event) => {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const user = await requireUser(event)
  return listAccountOrders(await useDatabase(event), user.id)
})
