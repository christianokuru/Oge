<script setup lang="ts">
import type { NuxtError } from '#app'

const { error } = defineProps<{ error: NuxtError }>()

const missing = computed(() => error.statusCode === 404)
useSeoMeta({ title: () => missing.value ? 'Page not found' : 'Something went wrong', robots: 'noindex' })

const reload = () => window.location.reload()
</script>

<template>
  <UApp>
    <NuxtLayout name="default">
      <div
        class="overflow-hidden px-gutter pb-14 md:pb-20"
        style="background-color: #F5BD1F"
      >
        <p
          v-if="missing"
          aria-hidden="true"
          class="display flex items-center justify-center text-[62vw] leading-[0.8] md:text-[32vw]"
        >
          4<img
            src="/images/products/balogun-indigo/front-960.webp"
            alt=""
            width="960"
            height="1200"
            class="-mx-[14vw] w-[62vw] md:-mx-[7vw] md:w-[32vw]"
          >4
        </p>
        <div class="grid gap-6 md:grid-cols-2 md:items-end">
          <h1 class="display text-title">
            {{ missing ? 'Nothing at this address' : 'We stopped for a moment' }}
          </h1>
          <div>
            <p class="max-w-md text-lg">
              {{ missing
                ? 'The page has moved, or was never here. The watches are where they always are.'
                : 'Something broke on our side, not yours. Nothing in your bag is lost. Try again in a minute.' }}
            </p>
            <div class="mt-6 flex flex-wrap gap-3">
              <UButton
                v-if="!missing"
                @click="reload"
              >
                Try again
              </UButton>
              <UButton
                :variant="missing ? 'solid' : 'outline'"
                class="bg-transparent ring-ink"
                :class="missing && 'bg-ink'"
                @click="clearError({ redirect: '/watches' })"
              >
                See the watches
              </UButton>
            </div>
          </div>
        </div>
      </div>
    </NuxtLayout>
  </UApp>
</template>
