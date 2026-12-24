import type { ProductKind } from '../types/product'

export function productPath(product: { kind: ProductKind, slug: string }): string {
  return `/${product.kind === 'watch' ? 'watches' : 'straps'}/${product.slug}`
}
