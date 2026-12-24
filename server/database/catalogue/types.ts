import type { ProductImage, ProductSpec } from '../../../shared/types/product'
import type { products } from '../schema'

export type NewProduct = typeof products.$inferInsert

type Shot = 'front' | 'angle' | 'detail' | 'back'

const SHOT_ALT: Record<Shot, string> = {
  front: 'seen straight on',
  angle: 'at an angle, showing the case and crown',
  detail: 'close up on the dial',
  back: 'caseback with a sample engraving'
}

export function shots(slug: string, title: string, names: Shot[]): ProductImage[] {
  return names.map(shot => ({
    base: `/images/products/${slug}/${shot}`,
    alt: `${title}, ${SHOT_ALT[shot]}`
  }))
}

export function specs(values: Record<string, string>): ProductSpec[] {
  return Object.entries(values).map(([label, value]) => ({ label, value }))
}
