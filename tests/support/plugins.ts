import type { H3Error, H3Event } from 'h3'
import type { NitroAppPlugin } from 'nitropack'
import databasePlugin from '../../server/plugins/database'
import errorsPlugin from '../../server/plugins/errors'
import './nitro'

type Hook = (...args: unknown[]) => unknown
const hooks: Record<string, Hook[]> = { error: [], afterResponse: [] }

const nitro = { hooks: { hook: (name: string, hook: Hook) => hooks[name]!.push(hook) } }
for (const plugin of [databasePlugin, errorsPlugin]) plugin(nitro as unknown as Parameters<NitroAppPlugin>[0])

const running = new Set<Promise<unknown>>()

/** Stands in for `waitUntil`: tests can wait for what outlives the response. */
export function settle(work: Promise<unknown>) {
  running.add(work)
  work.finally(() => running.delete(work))
}

export async function backgroundWork() {
  while (running.size) await Promise.all(running)
}

export const onError = (error: H3Error, event: H3Event) =>
  hooks.error!.forEach(hook => hook(error, { event, tags: ['request'] }))

export const afterResponse = (event: H3Event) => hooks.afterResponse!.forEach(hook => hook(event))
