import { z } from 'zod'

/** Postgres refuses some control characters, and none belong in what a person types. */
export const hasControlCharacters = (value: string) => /\p{Cc}/u.test(value)

const MESSAGE = 'Remove the hidden characters'

export const text = (max: number) => z.string().trim()
  .max(max, `Keep this under ${max} characters`)
  .refine(value => !hasControlCharacters(value), MESSAGE)

/** For notes and stories, where line breaks are welcome. */
export const longText = (max: number) => z.string().trim()
  .max(max, `Keep this under ${max} characters`)
  .refine(value => !hasControlCharacters(value.replace(/[\r\n\t]/g, '')), MESSAGE)
