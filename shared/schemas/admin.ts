import { z } from 'zod'
import { ORDER_STATUSES } from '../types/admin'

const required = (label: string, max: number) => z.string().trim().min(1, `Enter ${label}`).max(max, `Keep this under ${max} characters`)
const slug = z.string().trim().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use small letters, numbers and hyphens')

/** Only files this site serves: the sample photos and admin uploads. */
const imageBase = z.string().regex(/^\/(images|media)\/products\/[a-z0-9-]+(\/[a-z0-9-]+)?$/)

export const idSchema = z.object({ id: z.uuid() })

export const orderFilterSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1)
})

export const shipSchema = z.object({
  trackingUrl: z.url({ protocol: /^https$/, error: 'Paste the full link, starting with https://' })
    .max(500)
    .or(z.literal(''))
    .transform(url => url || null)
})

const stock = z.number('Enter how many you have').int().min(0).max(9999)

/** `from` is the count the admin was looking at, so a sale in the meantime is noticed. */
export const stockSchema = z.object({ from: stock, to: stock })

export const productSchema = z.object({
  kind: z.enum(['watch', 'strap']),
  family: slug,
  name: required('a name', 60),
  colour: required('a colour', 40),
  tagline: required('one line about it', 120),
  story: required('the story', 2000),
  price: z.number('Enter a price').int().min(100, 'Enter a price').max(100_000_00),
  field: z.string().regex(/^#[0-9a-f]{6}$/i, 'Use a colour like #BFD3DC'),
  engravable: z.boolean(),
  visible: z.boolean(),
  position: z.number('Enter a number').int().min(0).max(9999),
  specs: z.array(z.object({ label: required('a label', 40), value: required('a value', 160) })).max(20),
  images: z.array(z.object({ base: imageBase, alt: required('a description', 200) })).min(1, 'Add at least one photo').max(8)
})

export const newProductSchema = productSchema.extend({ slug, stock })

export type ProductInput = z.infer<typeof productSchema>
export type NewProductInput = z.infer<typeof newProductSchema>
export type OrderFilter = z.infer<typeof orderFilterSchema>
