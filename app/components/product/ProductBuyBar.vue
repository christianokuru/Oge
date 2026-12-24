<script setup lang="ts">
const { after } = defineProps<{
  title: string
  total: string
  /** The bar shows once this element has scrolled off the top. */
  after?: HTMLElement | null
}>()

const shown = ref(false)
/** Otherwise jumping straight past the element would never report a change. */
const BELOW_COUNTS_AS_VISIBLE = { rootMargin: '0px 0px 99999px 0px' }

onMounted(() => {
  const observer = new IntersectionObserver(([entry]) => {
    shown.value = !entry!.isIntersecting
  }, BELOW_COUNTS_AS_VISIBLE)
  watch(() => after, (element) => {
    observer.disconnect()
    if (element) observer.observe(element)
  }, { immediate: true })
  onScopeDispose(() => observer.disconnect())
})
</script>

<template>
  <div
    :inert="!shown"
    class="fixed inset-x-0 bottom-0 z-30 flex items-center gap-4 border-t border-ink bg-paper px-gutter pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-transform duration-200 lg:hidden"
    :class="{ 'translate-y-full': !shown }"
  >
    <p class="min-w-0 flex-1 leading-tight">
      <span class="block truncate text-sm">{{ title }}</span>
      <span class="font-medium tabular-nums">{{ total }}</span>
    </p>
    <UButton
      type="submit"
      form="buy"
    >
      Add to bag
    </UButton>
  </div>
</template>
