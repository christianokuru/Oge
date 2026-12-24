<script setup lang="ts">
import type { BagLine, Quote } from '#shared/types/order'

const { quote } = defineProps<{ quote: Quote | null, pending: boolean }>()
const { lines, ready, add, setQuantity, remove } = useBag()

const rows = computed(() => lines.value.map(line => ({
  line,
  priced: quote?.lines.find(item => isSameLine(item, line)),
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

function dropEngraving(line: BagLine) {
  remove(line)
  add({ slug: line.slug, quantity: line.quantity })
}
</script>

<template>
  <ul>
    <template v-if="ready">
      <BagRow
        v-for="{ line, priced, missing } in rows"
        :key="`${line.slug}:${line.engraving ?? ''}`"
        :line="line"
        :priced="priced"
        :missing="missing"
        :pending="pending"
        @quantity="setQuantity(line, $event)"
        @plain="dropEngraving(line)"
        @remove="removeLine(line, $event)"
      />
    </template>
    <li
      v-else
      class="-ml-gutter h-[47.5vw] w-[38vw] bg-wash sm:h-65 sm:w-52 lg:ml-0"
    />
  </ul>
</template>
