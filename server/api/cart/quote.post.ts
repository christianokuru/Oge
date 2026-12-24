import { quoteSchema } from '#shared/schemas/checkout'
import { quoteBag } from '../../services/pricing'

export default defineEventHandler(async (event) => {
  await limitRequests(event, 'QUOTE_LIMIT', 'quote')
  const bag = await readInput(event, quoteSchema)
  return quoteBag(await useDatabase(event), bag)
})
