export type ProductKind = 'watch' | 'strap'

/** `base` is an image path without its size suffix: `${base}-960.webp`. */
export interface ProductImage {
  base: string
  alt: string
}

export interface ProductSpec {
  label: string
  value: string
}

export interface ProductSummary {
  id: string
  slug: string
  kind: ProductKind
  family: string
  name: string
  colour: string
  tagline: string
  price: number
  currency: string
  inStock: boolean
  field: string
  fieldText: 'ink' | 'paper'
  image: ProductImage
}

export interface ProductDetail extends ProductSummary {
  /** Exact count, sent only when three or fewer are left. */
  stockLeft: number | null
  story: string
  specs: ProductSpec[]
  images: ProductImage[]
  engravable: boolean
  siblings: ProductSummary[]
  straps: ProductSummary[]
}
