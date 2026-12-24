import { and, eq } from 'drizzle-orm'
import { products, subscribers } from '../database/schema'
import type { Database } from '../utils/db'

/** Joins the news list, or the restock list of one product. False when the product does not exist. */
export async function subscribe(database: Database, email: string, productSlug?: string): Promise<boolean> {
  const product = productSlug && await database.query.products.findFirst({
    columns: { id: true },
    where: and(eq(products.slug, productSlug), eq(products.visible, true))
  })
  if (productSlug && !product) return false

  await database.insert(subscribers)
    .values({ email, productId: product ? product.id : null })
    // Asking again after a restock email means they want the next one too.
    .onConflictDoUpdate({ target: [subscribers.email, subscribers.productId], set: { notifiedAt: null } })
  return true
}
