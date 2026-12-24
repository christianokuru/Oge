import type { Hyperdrive, KVNamespace, R2Bucket, RateLimit } from '@cloudflare/workers-types'
import type { Database } from './utils/db'

declare module 'h3' {
  interface H3EventContext {
    database?: Promise<Database>
    cloudflare?: {
      env: {
        HYPERDRIVE?: Hyperdrive
        /** Direct Neon URL, used only until Hyperdrive is bound. */
        DATABASE_URL?: string
        MEDIA?: R2Bucket
        CACHE?: KVNamespace
        CHECKOUT_LIMIT?: RateLimit
      }
      context: { waitUntil(promise: Promise<unknown>): void }
    }
  }
}

export {}
