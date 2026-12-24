import { listProducts } from '../services/catalogue'

const PAGES = ['', '/watches', '/straps', '/gifts', '/about', '/help/delivery', '/help/warranty', '/help/size']

export default defineEventHandler(async (event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const products = await listProducts(await useDatabase(event))
  const paths = [...PAGES, ...products.map(product => productPath(product))]
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => `<url><loc>${siteUrl}${path}</loc></url>`).join('\n')}
</urlset>`
})
