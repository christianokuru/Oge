import { listAdminProducts } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  return listAdminProducts(await useDatabase(event))
})
