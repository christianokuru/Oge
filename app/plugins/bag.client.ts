/** Load the saved bag after hydration, and keep open tabs in step. */
export default defineNuxtPlugin((nuxtApp) => {
  const { restore } = useBag()
  nuxtApp.hook('app:mounted', restore)
  window.addEventListener('storage', restore)
})
