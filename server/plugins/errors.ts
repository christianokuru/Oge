import { isError } from 'h3'

/** Runs before Nitro logs an error with its message and URL, and leaves it nothing private to print. */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('error', (error, { event }) => {
    if (!isError(error) || !(error.unhandled || error.fatal)) return

    const route = event?.context.matchedRoute?.path ?? 'unknown route'
    console.error('[request error]', event?.method, route, describeError(error), stackFrames(error))

    Object.assign(error, { message: 'Server Error', cause: undefined, unhandled: false, fatal: false })
  })
})
