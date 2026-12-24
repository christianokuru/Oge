/** Load the saved bag once the page itself has hydrated, and keep open tabs in step. */
export default defineNuxtPlugin((nuxtApp) => {
  const { restore } = useBag()
  nuxtApp.hook('app:suspense:resolve', restore)
  window.addEventListener('storage', restore)
})
