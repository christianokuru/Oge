import { idSchema, productSchema } from '#shared/schemas/admin'
import { updateProduct } from '../../../../services/admin-products'
import { notifyRestock } from '../../../../services/email'

/** Stock and slug are not accepted here: stock has its own route, and old links must keep working. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const input = await readInput(event, productSchema)
  const product = await updateProduct(await useDatabase(event), id, input)
  if (!product) throw createError({ statusCode: 404, message: 'There is no such product.' })
  // Restocked while hidden: the people waiting hear once there is a page to visit.
  if (product.visible && product.stock > 0) await notifyRestock(event, product)
  return { id: product.id }
})
