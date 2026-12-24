/** Every product photo exists at these widths, as `${base}-${width}.webp`. */
export const PHOTO_WIDTHS = [480, 960, 1600] as const

/** Raise this after rendering again. Browsers keep our photos for a month and would show the old ones. */
const RENDER_VERSION = 2

/** Uploaded photos need no version: each upload gets a name of its own. */
export function photoUrl(base: string, width: typeof PHOTO_WIDTHS[number]) {
  const version = base.startsWith('/images/products/') ? `?v=${RENDER_VERSION}` : ''
  return `${base}-${width}.webp${version}`
}
