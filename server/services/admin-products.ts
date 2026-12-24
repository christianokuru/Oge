import { and, asc, eq, getTableColumns, isNull } from 'drizzle-orm'
import type { NewProductInput, ProductInput } from '#shared/schemas/admin'
import type { AdminProductRow } from '#shared/types/admin'
import { fieldTextFor } from '#shared/utils/colour'
import { STORE } from '#shared/utils/store'
import { products, subscribers } from '../database/schema'
import type { Database } from '../utils/db'

const { id, slug, kind, family, name, colour, price, currency, stock, visible, field, images } = getTableColumns(products)

export async function listAdminProducts(database: Database): Promise<AdminProductRow[]> {
  const rows = await database
    .select({ id, slug, kind, family, name, colour, price, currency, stock, visible, field, images, waiting: waiting(database) })
    .from(products)
    .orderBy(asc(products.position), asc(products.name))
  return rows.map(({ images, ...row }) => ({ ...row, image: images[0]! }))
}

export async function getAdminProduct(database: Database, productId: string) {
  const [product] = await database
    .select({ ...getTableColumns(products), waiting: waiting(database) })
    .from(products)
    .where(eq(products.id, productId))
  return product
}

/** People who asked to hear when the product is back and have not been told yet. */
function waiting(database: Database) {
  return database.$count(subscribers, and(eq(subscribers.productId, products.id), isNull(subscribers.notifiedAt)))
}

/** Undefined when the slug is already in use. */
export async function createProduct(database: Database, input: NewProductInput) {
  const [created] = await database.insert(products)
    .values({ ...input, currency: STORE.currency, fieldText: fieldTextFor(input.field) })
    .onConflictDoNothing({ target: products.slug })
    .returning({ id: products.id })
  return created
}

export async function updateProduct(database: Database, productId: string, input: ProductInput) {
  const [updated] = await database.update(products)
    .set({ ...input, fieldText: fieldTextFor(input.field) })
    .where(eq(products.id, productId))
    .returning()
  return updated
}

/** Undefined when the count is no longer `from`: something sold, or someone else edited it. */
export async function changeStock(database: Database, productId: string, from: number, to: number) {
  const [updated] = await database.update(products)
    .set({ stock: to })
    .where(and(eq(products.id, productId), eq(products.stock, from)))
    .returning()
  return updated
}
