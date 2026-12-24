import { and, asc, eq } from 'drizzle-orm'
import type { ProductDetail, ProductKind, ProductSummary } from '#shared/types/product'
import { products } from '../database/schema'
import type { Database } from '../utils/db'

type ProductRow = typeof products.$inferSelect

export const LOW_STOCK = 3

export function toSummary(row: ProductRow): ProductSummary {
  const { id, slug, kind, family, name, colour, tagline, price, currency, field, fieldText } = row
  return {
    id, slug, kind, family, name, colour, tagline, price, currency, field, fieldText,
    inStock: row.stock > 0,
    image: row.images[0]!
  }
}

function listVisible(database: Database, filter: { kind?: ProductKind, family?: string }) {
  return database.query.products.findMany({
    where: and(
      eq(products.visible, true),
      filter.kind && eq(products.kind, filter.kind),
      filter.family ? eq(products.family, filter.family) : undefined
    ),
    orderBy: asc(products.position)
  })
}

export async function listProducts(database: Database, kind?: ProductKind): Promise<ProductSummary[]> {
  const rows = await listVisible(database, { kind })
  return rows.map(toSummary)
}

export async function getProduct(database: Database, slug: string): Promise<ProductDetail | null> {
  const row = await database.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.visible, true))
  })
  if (!row) return null

  const family = await listVisible(database, { family: row.family })
  const straps = row.kind === 'watch' ? await listVisible(database, { kind: 'strap' }) : []

  return {
    ...toSummary(row),
    story: row.story,
    specs: row.specs,
    images: row.images,
    engravable: row.engravable,
    stockLeft: row.stock > 0 && row.stock <= LOW_STOCK ? row.stock : null,
    siblings: family.filter(item => item.id !== row.id).map(toSummary),
    straps: straps.map(toSummary)
  }
}
