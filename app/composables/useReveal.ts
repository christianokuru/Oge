let started = false

/**
 * Elements marked `data-aos="fade-up"` rise into place the first time they scroll into view.
 * The styles are in main.css and stay off until the library runs, so nothing is hidden without it.
 * Mark only elements with a fixed class: Vue would wipe the library's classes along with a changed one.
 */
export function useReveal() {
  onNuxtReady(async () => {
    if (started || prefersLessMotion()) return
    started = true
    const { default: AOS } = await import('aos')
    // What someone is already reading must not vanish and come back.
    for (const element of document.querySelectorAll('[data-aos]')) {
      if (element.getBoundingClientRect().top < innerHeight) element.removeAttribute('data-aos')
    }
    AOS.init({ once: true, offset: 60 })
    // Positions are measured once, so measure again when the page changes height.
    new ResizeObserver(() => AOS.refresh()).observe(document.body)
  })
}
