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
  for (const width of PHOTO_WIDTHS) form.append(String(width), await resize(source, width, field))
  source.close()
  return form
}

/** Our cut-out photos leave at least a quarter of the frame fully clear. With the background left in, none of it is. */
const CLEAR_SHARE = 0.1

export async function hasClearBackground(base: string): Promise<boolean> {
  const photo = new Image()
  photo.src = `${base}-480.webp`
  await photo.decode()
  const canvas = document.createElement('canvas')
  canvas.width = photo.naturalWidth
  canvas.height = photo.naturalHeight
  const context = canvas.getContext('2d')!
  context.drawImage(photo, 0, 0)
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height)
  let clear = 0
  for (let alpha = 3; alpha < data.length; alpha += 4) if (!data[alpha]) clear++
  return clear / (data.length / 4) > CLEAR_SHARE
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
