import { z } from 'zod'
import { bagLineSchema } from './checkout'

export const subscribeSchema = z.object({
  email: z.email('Enter a valid email').max(254).toLowerCase(),
  productSlug: bagLineSchema.shape.slug.optional()
})
