/**
 * Lets the phone's Back button close a drawer instead of leaving the page: opening adds a
 * history entry for Back to use up.
 */
export function useBackToClose(open: Ref<boolean>) {
  const router = useRouter()
  let hasEntry = false

  watch(open, (isOpen) => {
    if (isOpen) {
      history.pushState(history.state, '')
      hasEntry = true
    } else if (hasEntry) {
      hasEntry = false
      history.back()
    }
  })

  function closeOnBack() {
    hasEntry = false
    open.value = false
  }
  onMounted(() => window.addEventListener('popstate', closeOnBack))
  onUnmounted(() => window.removeEventListener('popstate', closeOnBack))

  // A link inside the drawer takes the entry's place, so Back never lands on it.
  onUnmounted(router.beforeEach((to, from) => {
    if (!hasEntry || to.fullPath === from.fullPath) return
    hasEntry = false
    return { ...to, replace: true }
  }))
}
