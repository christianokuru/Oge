/** Close the request's connection once the response, and any background work, is done. */
export default defineNitroPlugin((nitro) => {
  nitro.hooks.hook('afterResponse', async (event) => {
    const database = await event.context.database?.catch(() => undefined)
    await database?.$client.end()
  })
})
