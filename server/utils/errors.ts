/**
 * A failed query quotes its values, such as a customer's address, in the error message.
 * These describe an error for the logs without quoting it.
 */
export function describeError(error: unknown): string {
  const source = error instanceof Error && error.cause instanceof Error ? error.cause : error
  if (!(source instanceof Error)) return ''
  return [source.name, 'code' in source && source.code].filter(Boolean).join(' ')
}

export function stackFrames({ message, stack = '' }: Error): string {
  const messageStart = stack.indexOf(message)
  return messageStart < 0 ? '' : stack.slice(messageStart + message.length)
}
