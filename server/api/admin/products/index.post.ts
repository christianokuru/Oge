import { newProductSchema } from '#shared/schemas/admin'
import { createProduct } from '../../../services/admin-products'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readInput(event, newProductSchema)
  const product = await createProduct(await useDatabase(event), input)
  if (!product) {
    const message = 'Another product already uses this link.'
    throw createError({ statusCode: 409, message, data: { fields: { slug: message } } })
  }
  return product
})
