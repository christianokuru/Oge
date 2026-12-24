import { z } from 'zod'
import { text } from './text'

/** What a customer may set about themselves. The shop has no use for profile pictures. */
export const profileSchema = z.object({
  name: text(100).optional(),
  image: z.null('Profile pictures are not supported').optional()
})
