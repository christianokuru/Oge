import type { H3Event } from 'h3'

/** For work that may outlive the response. The request's database connection stays open until it is done. */
export function runInBackground(event: H3Event, work: Promise<unknown>) {
  event.context.background ??= []
  event.context.background.push(work)
  event.waitUntil(work)
}
