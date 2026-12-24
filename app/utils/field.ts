import type { ProductSummary } from '#shared/types/product'

/** The flat colour a watch owns, with the text colour that reads on it. */
export function fieldStyle({ field, fieldText }: Pick<ProductSummary, 'field' | 'fieldText'>) {
  return { backgroundColor: field, color: `var(--color-${fieldText})` }
}
