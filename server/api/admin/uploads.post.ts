import { PHOTO_WIDTHS } from '#shared/utils/photo'
import { MAX_PHOTO_BYTES, photoType, storePhoto, type Photo } from '../../services/admin-photos'

const MAX_BODY_BYTES = PHOTO_WIDTHS.length * MAX_PHOTO_BYTES + 10_000

/** Expects one multipart file per width, named `480`, `960` and `1600`. */
export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const bucket = event.context.cloudflare?.env.MEDIA
  if (!bucket) {
    throw createError({ statusCode: 503, message: 'Photo storage is not connected here. Uploads work on the live site.' })
  }

  // Checked before reading, so an oversized body is never held in memory.
  const size = Number(getRequestHeader(event, 'content-length'))
  if (!size || size > MAX_BODY_BYTES) throw createError({ statusCode: 413, message: 'That photo is too large.' })

  const parts = await readMultipartFormData(event) ?? []
  const photo = {} as Photo
  for (const width of PHOTO_WIDTHS) {
    const data = parts.find(part => part.name === String(width))?.data
    if (!data || data.length > MAX_PHOTO_BYTES || !photoType(data)) {
      throw createError({ statusCode: 400, message: 'That photo could not be read. Try another one.' })
    }
    photo[width] = data
  }
  return storePhoto(bucket, photo)
})
