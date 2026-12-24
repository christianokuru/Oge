export default defineEventHandler((event) => {
  const { siteUrl, storeOpen } = useRuntimeConfig(event).public
  setHeader(event, 'Content-Type', 'text/plain; charset=utf-8')
  if (!storeOpen) return 'User-agent: *\nDisallow: /\n'
  return `User-agent: *
Disallow: /account
Disallow: /admin
Disallow: /api
Disallow: /bag
Disallow: /checkout
Disallow: /orders

Sitemap: ${siteUrl}/sitemap.xml
`
})
