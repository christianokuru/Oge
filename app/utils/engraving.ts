/** Why these words cannot be cut, or an empty string. The server applies the same two rules. */
export function engravingProblem(words: string): string {
  if (!ENGRAVING_PATTERN.test(words)) return 'We can cut letters, numbers and . , : \' & · + - / only.'
  const extra = words.trim().length - STORE.engravingMaxLength
  return extra > 0 ? `Too long to fit. Cut ${extra === 1 ? 'one character' : `${extra} characters`}.` : ''
}
