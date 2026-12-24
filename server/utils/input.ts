import type { H3Event } from 'h3'
import type { ZodType, z } from 'zod'
import { hasControlCharacters } from '#shared/schemas/text'

/** Parses the JSON body. A 400 carries a readable message and one message per field in `data`. */
export async function readInput<Schema extends ZodType>(event: H3Event, schema: Schema): Promise<z.output<Schema>> {
  const result = schema.safeParse(await readBody(event))
  if (result.success) return result.data

  const fields: Record<string, string> = {}
  for (const issue of result.error.issues) fields[issue.path.join('.')] ??= issue.message
  throw createError({
    statusCode: 400,
    statusMessage: 'Bad Request',
    message: result.error.issues[0]!.message,
    data: { fields }
  })
}

/** A slug or token from the address. */
export function readParam(event: H3Event, name: string): string {
  const value = getRouterParam(event, name) ?? ''
  if (hasControlCharacters(value)) throw createError({ statusCode: 400, message: 'That address is not valid' })
  return value
}
