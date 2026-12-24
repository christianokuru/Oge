const WIDTHS = [480, 960, 1600]
const QUALITY = 0.82

/** A photo problem the person can fix, as opposed to a failed upload. */
export class PhotoError extends Error {}

/**
 * One picture per width, ready to post. Phone photos are several megabytes, so they shrink before they travel.
 * WebP keeps the clear background. Safari cannot make WebP, so there it is a JPEG on the product's field colour.
 */
export async function preparePhoto(file: File, field: string): Promise<FormData> {
  const source = await createImageBitmap(file).catch(() => {
    throw new PhotoError('That file is not a photo this browser can open.')
  })
  const form = new FormData()
  for (const width of WIDTHS) form.append(String(width), await resize(source, width, field))
  source.close()
  return form
}

async function resize(source: ImageBitmap, width: number, field: string): Promise<Blob> {
  const scale = Math.min(1, width / source.width)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(source.width * scale)
  canvas.height = Math.round(source.height * scale)
  const context = canvas.getContext('2d')!
  context.imageSmoothingQuality = 'high'
  context.drawImage(source, 0, 0, canvas.width, canvas.height)

  const webp = await encode(canvas, 'image/webp')
  // A browser that cannot encode WebP quietly returns a PNG.
  if (webp?.type === 'image/webp') return webp

  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = field
  context.fillRect(0, 0, canvas.width, canvas.height)
  const jpeg = await encode(canvas, 'image/jpeg')
  if (!jpeg) throw new PhotoError('This browser could not resize that photo. Try a smaller one.')
  return jpeg
}

function encode(canvas: HTMLCanvasElement, type: string) {
  return new Promise<Blob | null>(done => canvas.toBlob(done, type, QUALITY))
}
