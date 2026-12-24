const INK = '#11110f'

/** Relative luminance, as WCAG defines it. */
function luminance(hex: string): number {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

/** Whichever of our two text colours reads better on a field. */
export function fieldTextFor(field: string): 'ink' | 'paper' {
  const onField = luminance(field) + 0.05
  return onField / (luminance(INK) + 0.05) >= 1.05 / onField ? 'ink' : 'paper'
}
