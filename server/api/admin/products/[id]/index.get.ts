import { idSchema } from '#shared/schemas/admin'
import { getAdminProduct } from '../../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const product = await getAdminProduct(await useDatabase(event), id)
  if (!product) throw createError({ statusCode: 404, message: 'There is no such product.' })
  return product
})
