import type { R2Bucket } from '@cloudflare/workers-types'

export const PHOTO_WIDTHS = [480, 960, 1600] as const
export const MAX_PHOTO_BYTES = 2_000_000

export type Photo = Record<typeof PHOTO_WIDTHS[number], Uint8Array>

export const PHOTO_TYPES = ['image/webp', 'image/jpeg'] as const

/** Read from the bytes themselves. The name and type sent by the browser are never trusted. */
export function photoType(bytes: Uint8Array): typeof PHOTO_TYPES[number] | null {
  if (isWebp(bytes)) return 'image/webp'
  const isJpeg = bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF && bytes.at(-2) === 0xFF && bytes.at(-1) === 0xD9
  return isJpeg ? 'image/jpeg' : null
}

/** RIFF container, WEBP form, and a length that matches the bytes received. */
function isWebp(bytes: Uint8Array): boolean {
  if (bytes.length < 16) return false
  const ascii = (start: number) => String.fromCharCode(...bytes.subarray(start, start + 4))
  const declared = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(4, true) + 8
  return ascii(0) === 'RIFF' && ascii(8) === 'WEBP' && ['VP8 ', 'VP8L', 'VP8X'].includes(ascii(12)) && declared === bytes.length
}

/**
 * Returns the image `base`, which the shop completes with `-480.webp` and so on. Safari cannot
 * make WebP, so a `.webp` key may hold a JPEG. Browsers go by the content type, not the name.
 */
export async function storePhoto(bucket: R2Bucket, photo: Photo): Promise<{ base: string }> {
  const key = `products/${crypto.randomUUID()}`
  for (const width of PHOTO_WIDTHS) {
    await bucket.put(`${key}-${width}.webp`, photo[width], { httpMetadata: { contentType: photoType(photo[width])! } })
  }
  return { base: `/media/${key}` }
}
