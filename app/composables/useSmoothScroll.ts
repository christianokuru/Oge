import type Lenis from 'lenis'

/**
 * Eases the mouse wheel. Phones and tablets keep their own scrolling, which is already smooth,
 * and never download the library.
 */
export function useSmoothScroll() {
  let lenis: Lenis | undefined
  let left = false

  onNuxtReady(async () => {
    if (left || !matchMedia('(pointer: fine)').matches || prefersLessMotion()) return
    const [{ default: Lenis }] = await Promise.all([import('lenis'), import('lenis/dist/lenis.css')])
    if (left) return
    lenis = new Lenis({
      autoRaf: true,
      allowNestedScroll: true,
      stopInertiaOnNavigate: true,
      // An open drawer locks the body. Leave the wheel alone so the page behind stays put.
      prevent: () => document.body.style.overflow === 'hidden'
    })
  })

  onUnmounted(() => {
    left = true
    lenis?.destroy()
  })
}
