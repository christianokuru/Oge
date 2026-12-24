import { idSchema, stockSchema } from '#shared/schemas/admin'
import { changeStock } from '../../../../services/admin-products'
import { notifyRestock } from '../../../../services/email'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const { id } = await getValidatedRouterParams(event, idSchema.parse)
  const { from, to } = await readInput(event, stockSchema)
  const product = await changeStock(await useDatabase(event), id, from, to)
  if (!product) throw createError({ statusCode: 409, message: 'The count changed while you were editing. Check the new number and try again.' })
  if (product.visible && product.stock > 0) await notifyRestock(event, product)
  return { stock: product.stock }
})
