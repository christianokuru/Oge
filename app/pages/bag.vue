<script setup lang="ts">
const { lines, ready } = useBag()
const { quote, pending, failure, retry } = useQuote()

useSeoMeta({ title: 'Bag', robots: 'noindex' })
</script>

<template>
  <div class="px-gutter pt-8">
    <h1 class="display text-title">
      Your bag
    </h1>
    <BagEmpty v-if="ready && !lines.length" />
    <div
      v-else
      class="mt-6 lg:mt-10 lg:grid lg:grid-cols-[1fr_25rem] lg:items-start lg:gap-16"
    >
      <BagLines
        :quote="quote"
        :pending="pending"
      />
      <BagTotals
        :quote="quote"
        :pending="pending"
        :failure="failure"
        class="mt-8 lg:sticky lg:top-24 lg:mt-0"
        @retry="retry"
      />
    </div>
  </div>
</template>
