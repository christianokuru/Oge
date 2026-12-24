import type { H3Event } from 'h3'
import type { ZodType, z } from 'zod'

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
