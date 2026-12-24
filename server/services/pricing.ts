import { and, eq, inArray } from 'drizzle-orm'
import type { z } from 'zod'
import type { quoteSchema } from '#shared/schemas/checkout'
import type { PricedLine, Quote } from '#shared/types/order'
import { DELIVERY_ZONES, STORE } from '#shared/utils/store'
import { products } from '../database/schema'
import type { Database } from '../utils/db'

type ProductRow = typeof products.$inferSelect
type Bag = z.output<typeof quoteSchema>

export async function quoteBag(database: Database, bag: Bag): Promise<Quote> {
  const rows = await database.query.products.findMany({
    where: and(
      inArray(products.slug, bag.lines.map(line => line.slug)),
      eq(products.visible, true),
      eq(products.currency, STORE.currency)
    )
  })
  return priceBag(bag, rows)
}

export function priceBag(bag: Bag, rows: ProductRow[]): Quote {
  const productBySlug = new Map(rows.map(row => [row.slug, row]))
  const stockLeft = new Map(rows.map(row => [row.id, row.stock]))
  const missing = new Set<string>()
  const lines: PricedLine[] = []

  for (const { slug, quantity, engraving } of bag.lines) {
    const product = productBySlug.get(slug)
    if (!product) {
      missing.add(slug)
      continue
    }
    // Lines that differ only by engraving draw on the same stock, first line first.
    const left = stockLeft.get(product.id)!
    stockLeft.set(product.id, Math.max(0, left - quantity))
    lines.push(priceLine(product, quantity, left, engraving))
  }

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0)
  const giftBox = bag.giftBox ? STORE.giftBoxPrice : 0
  const delivery = bag.zone ? DELIVERY_ZONES[bag.zone].price : 0

  return {
    currency: STORE.currency,
    subtotal,
    giftBox,
    delivery,
    total: subtotal + giftBox + delivery,
    lines,
    missing: [...missing],
    purchasable: missing.size === 0 && lines.every(line => line.available >= line.quantity && !line.engravingUnavailable)
  }
}

function priceLine(product: ProductRow, quantity: number, stock: number, engraving?: string): PricedLine {
  const engravingUnavailable = !!engraving && !product.engravable
  const engravingPrice = engraving && product.engravable ? STORE.engravingPrice : 0
  return {
    slug: product.slug,
    quantity,
    engraving,
    productId: product.id,
    kind: product.kind,
    name: product.name,
    colour: product.colour,
    image: product.images[0]!,
    field: product.field,
    unitPrice: product.price,
    engravingPrice,
    engravingUnavailable,
    lineTotal: (product.price + engravingPrice) * quantity,
    available: Math.min(stock, STORE.maxPerLine)
  }
}
