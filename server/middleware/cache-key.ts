/** The only parts of a link that change what a public page shows. */
const MEANINGFUL = ['family', 'sort']

/**
 * Cached pages are stored per URL. Without this, every ad click with its own tracking code
 * would miss the cache and store another copy.
 */
export default defineEventHandler((event) => {
  if (!event.path.includes('?') || !getRouteRules(event).cache) return
  const { pathname, searchParams } = getRequestURL(event)
  const kept = new URLSearchParams([...searchParams].filter(([key]) => MEANINGFUL.includes(key)))
  const url = kept.size ? `${pathname}?${kept}` : pathname
  // Nitro names cache entries after `originalUrl`; the page is rendered from `url`.
  Object.assign(event.node.req, { url, originalUrl: url })
})
