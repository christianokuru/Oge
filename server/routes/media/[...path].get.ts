import { PHOTO_TYPES } from '../../services/admin-photos'

/** Photos uploaded in the admin. Keys are never reused, so browsers may keep them for good. */
export default defineEventHandler(async (event) => {
  const path = getRouterParam(event, 'path') ?? ''
  const photo = /^products\/[a-f0-9-]{36}-(480|960|1600)\.webp$/.test(path)
    && await event.context.cloudflare?.env.MEDIA?.get(path)
  const type = photo && PHOTO_TYPES.find(known => known === photo.httpMetadata?.contentType)
  if (!photo || !type) throw createError({ statusCode: 404, message: 'Photo not found' })

  setResponseHeaders(event, {
    'Content-Type': type,
    'Content-Length': photo.size,
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff'
  })
  return photo.body
})
