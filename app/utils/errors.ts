import { FetchError } from 'ofetch'

/** The server's own message for 4xx answers; the fallback for anything unexpected. */
export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof FetchError && error.statusCode && error.statusCode < 500) {
    return error.data?.message || error.statusMessage || fallback
  }
  return fallback
}
