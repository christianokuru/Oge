/** `Marina`, `Salt` is Marina Salt. Strap names already hold their colour, so it is not said twice. */
export function productTitle({ name, colour }: { name: string, colour: string }): string {
  return name.toLowerCase().includes(colour.toLowerCase()) ? name : `${name} ${colour}`.trim()
}
