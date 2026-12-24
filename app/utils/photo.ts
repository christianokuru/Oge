const WIDTHS = [480, 960, 1600]
const QUALITY = 0.82

/** A photo problem the person can fix, as opposed to a failed upload. */
export class PhotoError extends Error {}

/** One WebP per width, ready to post. Phone photos are several megabytes, so they shrink before they travel. */
export async function preparePhoto(file: File): Promise<FormData> {
  const source = await createImageBitmap(file).catch(() => {
    throw new PhotoError('That file is not a photo this browser can open.')
  })
  const form = new FormData()
  for (const width of WIDTHS) form.append(String(width), await resize(source, width), `${width}.webp`)
  source.close()
  return form
}

async function resize(source: ImageBitmap, width: number): Promise<Blob> {
  const scale = Math.min(1, width / source.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)

  const blob = await new Promise<Blob | null>(done => canvas.toBlob(done, 'image/webp', QUALITY))
  // Safari quietly returns a PNG instead.
  if (blob?.type !== 'image/webp') {
    throw new PhotoError('This browser cannot make WebP photos. Use Chrome on Android or on a computer.')
  }
  return blob
}
