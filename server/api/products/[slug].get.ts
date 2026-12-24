import { getProduct } from '../../services/catalogue'

export default defineEventHandler(async (event) => {
  const product = await getProduct(await useDatabase(event), readParam(event, 'slug'))
  if (!product) throw createError({ statusCode: 404, statusMessage: 'Watch not found' })
  return product
})
