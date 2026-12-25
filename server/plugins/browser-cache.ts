/**
 * Cached routes are kept for a day on the server, and Nitro would tell browsers the same.
 * Browsers ask again after five minutes, so a deploy reaches everyone quickly.
 */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('beforeResponse', (event) => {
    if (!getRouteRules(event).cache || event.node.res.headersSent) return
    setResponseHeader(event, 'Cache-Control', 'public, max-age=300')
  })
})
