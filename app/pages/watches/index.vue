<script setup lang="ts">
const SORTS = [
  { value: '', label: 'Our order' },
  { value: 'price-asc', label: 'Price, low to high' },
  { value: 'price-desc', label: 'Price, high to low' }
]

const route = useRoute()
const router = useRouter()
const { data: watches, error } = await useFetch('/api/products', { query: { kind: 'watch' } })
if (error.value || !watches.value) throw createError({ statusCode: 503, statusMessage: 'The watches did not load', fatal: true })

const all = watches.value
const families = [...new Map(all.map(watch => [watch.family, watch.name]))]

const sort = computed(() => String(route.query.sort ?? ''))
const family = computed(() => families.find(([slug]) => slug === route.query.family))

const shown = computed(() => {
  const list = family.value ? all.filter(watch => watch.family === family.value![0]) : [...all]
  if (sort.value === 'price-asc') return list.sort((a, b) => a.price - b.price)
  if (sort.value === 'price-desc') return list.sort((a, b) => b.price - a.price)
  return list
})

/** An empty value drops the key, so the plain list keeps the plain address. */
const withQuery = (change: Record<string, string>) => {
  const query = { ...route.query, ...change }
  return { query: Object.fromEntries(Object.entries(query).filter(([, value]) => value)) }
}

useSeoMeta({
  title: () => family.value ? `${family.value[1]} watches` : 'All watches',
  description: 'The full Ogè range: Third Mainland, Balogun, Marina and Broad Street. Compare colours and prices, then have the back engraved.'
})
</script>

<template>
  <div class="px-gutter">
    <h1 class="display pt-8 pb-[0.24em] text-hero">
      {{ family ? family[1] : 'Watches' }}
    </h1>
    <div class="justify-between gap-10 border-b border-ink pb-2 md:flex md:items-end">
      <nav aria-label="Filter by family">
        <ul class="flex flex-wrap gap-x-5">
          <li
            v-for="[slug, name] in [['', 'All'], ...families]"
            :key="slug"
          >
            <NuxtLink
              :to="withQuery({ family: slug! })"
              :aria-current="slug === (family?.[0] ?? '') ? 'true' : undefined"
              class="flex min-h-11 items-center underline-offset-6 hover:underline aria-current:font-medium aria-current:underline aria-current:decoration-2"
            >{{ name }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <label class="flex min-h-11 shrink-0 items-center gap-2">
        Sort
        <select
          :value="sort"
          class="min-h-11 bg-transparent font-medium"
          @change="router.push(withQuery({ sort: ($event.target as HTMLSelectElement).value }))"
        >
          <option
            v-for="option in SORTS"
            :key="option.value"
            :value="option.value"
          >{{ option.label }}</option>
        </select>
      </label>
    </div>
    <p
      class="sr-only"
      role="status"
    >
      {{ shown.length }} watches
    </p>
    <ul
      class="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 md:gap-y-14"
      :class="shown.length < 5 ? 'few' : 'edited'"
    >
      <li
        v-for="(watch, index) in shown"
        :key="watch.id"
        data-aos="fade-up"
      >
        <ProductCard
          :product="watch"
          :priority="index === 0"
          :sizes="index % 5 ? '(min-width: 768px) 25vw, 50vw' : '(min-width: 768px) 50vw, 100vw'"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* Groups of five: one large watch beside four small ones, changing sides each time. */
.edited > :nth-child(5n + 1),
.few > :first-child:nth-last-child(odd) { grid-column: span 2; }

@media (min-width: 48rem) {
  .edited { grid-template-columns: repeat(4, 1fr); grid-auto-flow: dense; }
  .edited > :nth-child(5n + 1) { grid-row: span 2; }
  .edited > :nth-child(10n + 6) { grid-column: 3 / span 2; }

  .few { grid-template-columns: repeat(7, 1fr); align-items: end; }
  .few > * { grid-column: span 2; }
  .few > :first-child:first-child { grid-column: span 3; }
}
</style>
