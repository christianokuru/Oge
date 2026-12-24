import { drizzle } from 'drizzle-orm/node-postgres'
import { straps } from './catalogue/straps'
import { watches } from './catalogue/watches'
import { products } from './schema'

/** Adds missing products only, so edits made in the admin are never overwritten. */
const database = drizzle(process.env.DATABASE_URL!)

const added = await database
  .insert(products)
  .values([...watches, ...straps])
  .onConflictDoNothing({ target: products.slug })
  .returning({ slug: products.slug })

console.warn(`Added ${added.length} products`)
await database.$client.end()
