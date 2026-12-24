/** Nitro calls `afterResponse` when a request succeeds and `error` when it fails. */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('afterResponse', event => event.waitUntil(closeDatabase(event)))
  nitro.hooks.hook('error', (_error, { event }) => event?.waitUntil(closeDatabase(event)))
})
