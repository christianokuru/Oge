import { FetchError } from 'ofetch'

/** The server's own message for 4xx answers and 503 (checkout closed); the fallback for anything unexpected. */
export function errorMessage(error: unknown, fallback: string): string {
  if (!(error instanceof FetchError) || !error.statusCode) return fallback
  if (error.statusCode < 500 || error.statusCode === 503) {
    return error.data?.message || error.statusMessage || fallback
  }
  return fallback
}
