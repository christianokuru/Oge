import type { EventHandler } from 'h3'

const files = import.meta.glob<{ default: EventHandler }>('../../server/api/admin/**/*.ts', { eager: true })

/** Every admin route on disk, so a new one is tested for access without being listed. */
export const adminRoutes = Object.entries(files).map(([file, { default: handler }]) => {
  const [, path, method] = file.match(/server(.+?)(?:\/index)?\.(get|post|put|patch|delete)\.ts$/)!
  return { method: method as 'get' | 'post' | 'put' | 'patch' | 'delete', path: path!.replace(/\[(\w+)\]/g, ':$1'), handler }
})
