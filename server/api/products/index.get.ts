import { z } from 'zod'
import { listProducts } from '../../services/catalogue'

const query = z.object({ kind: z.enum(['watch', 'strap']).optional() })

export default defineEventHandler(async (event) => {
  const { kind } = await getValidatedQuery(event, query.parse)
  return listProducts(await useDatabase(event), kind)
})
