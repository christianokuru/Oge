import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

export default defineConfig({
  resolve: {
    alias: {
      '#shared': path('./shared'),
      // Nitro owns this dependency, so pnpm does not link it at the top level.
      'h3': path('./node_modules/.pnpm/node_modules/h3')
    }
  },
  test: {
    include: ['tests/{unit,integration}/**/*.test.ts'],
    globalSetup: './tests/support/migrate.ts',
    setupFiles: './tests/support/nitro.ts',
    // Every file shares one database.
    fileParallelism: false,
    env: { DATABASE_URL: 'postgres://oge:oge@localhost:5433/oge_test' }
  }
})
