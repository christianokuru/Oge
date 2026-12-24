<script setup lang="ts">
import type { BagLine, Quote } from '#shared/types/order'

const { quote } = defineProps<{ quote: Quote | null, pending: boolean }>()
const { lines, ready, setQuantity, setEngraving, remove } = useBag()

/** While changed words wait for a new quote, the row keeps the product it already knows. */
function pricedFor(line: BagLine) {
  const known = quote?.lines.find(item => item.slug === line.slug)
  return quote?.lines.find(item => isSameLine(item, line)) ?? (known && { ...known, engravingUnavailable: false })
}

const rows = computed(() => lines.value.map(line => ({
  line,
  priced: pricedFor(line),
  missing: quote?.missing.includes(line.slug) ?? false
})))

const toast = useToast()

function removeLine(line: BagLine, name: string) {
  const putBack = remove(line)
  toast.add({
    title: `${name} removed.`,
    duration: 10000,
    close: false,
    progress: false,
    orientation: 'horizontal',
    ui: { root: 'rounded-none border border-ink py-1 shadow-none ring-0', title: 'text-base' },
    actions: [{ label: 'Put it back', variant: 'link', size: 'xl', class: 'px-0 underline underline-offset-4', onClick: putBack }]
  })
}
</script>

<template>
  <ul>
    <template v-if="ready">
      <BagRow
        v-for="({ line, priced, missing }, index) in rows"
        :key="`${line.slug}:${index}`"
        :line="line"
        :priced="priced"
        :missing="missing"
        :pending="pending"
        @quantity="setQuantity(line, $event)"
        @engraving="setEngraving(line, $event)"
        @remove="removeLine(line, $event)"
      />
    </template>
    <li
      v-else
      class="-ml-gutter h-[47.5vw] w-[38vw] bg-wash sm:h-65 sm:w-52 lg:ml-0"
    />
  </ul>
</template>
