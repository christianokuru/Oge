<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const MAX_PHOTOS = 8

const images = defineModel<ProductImage[]>({ required: true })
const { field, title } = defineProps<{ field: string, title: string }>()

const uploading = ref(false)
const problem = ref('')
/** Set once a photo has been saved with its background filled in. */
const filled = ref(false)

const mainPhoto = computed(() => images.value[0]?.base)
const solidBackground = ref(false)
watch(mainPhoto, async (base) => {
  solidBackground.value = false
  // A photo that will not load is a different problem, and not one to guess about.
  const isClear = !base || await hasClearBackground(base).catch(() => true)
  if (base === mainPhoto.value) solidBackground.value = !isClear
}, { immediate: true })

async function add(event: Event) {
  const input = event.target as HTMLInputElement
  const files = [...input.files ?? []].slice(0, MAX_PHOTOS - images.value.length)
  uploading.value = true
  problem.value = ''
  try {
    for (const file of files) {
      const body = await preparePhoto(file, field)
      const { base } = await $fetch('/api/admin/uploads', { method: 'POST', body })
      filled.value ||= (body.get('960') as File).type === 'image/jpeg'
      images.value.push({ base, alt: title })
    }
  } catch (error) {
    problem.value = errorMessage(error, error instanceof PhotoError ? error.message : 'The photo did not upload. Check your connection and try again.')
  }
  uploading.value = false
  input.value = ''
}

function makeMain(index: number) {
  images.value.unshift(...images.value.splice(index, 1))
}
</script>

<template>
  <fieldset>
    <legend class="display text-subhead">
      Photos
    </legend>
    <p class="mt-2 text-mute">
      Upright photos, four wide by five tall, with the background removed. The first one is the main photo.
    </p>
    <p
      role="status"
      class="mt-4 border-l-4 border-alert pl-4 empty:hidden"
    >
      <template v-if="solidBackground">
        The front photo needs a clear background. This one is solid, so it covers the watch's name in the shop. {{ filled
          ? 'This browser cannot save clear photos. Upload it again from Chrome.'
          : 'Remove the background, save it as a PNG and upload it again.' }}
      </template>
    </p>
    <ul
      v-if="images.length"
      class="mt-5 border-t border-ink"
    >
      <li
        v-for="(image, index) in images"
        :key="image.base"
        class="grid grid-cols-[6rem_1fr] gap-4 border-b border-line py-4"
      >
        <div :style="{ backgroundColor: field }">
          <ProductImage
            :image="{ ...image, alt: '' }"
            sizes="96px"
            class="aspect-4/5 w-full object-contain"
          />
        </div>
        <div>
          <UFormField
            label="Describe it for people who cannot see it"
            :name="`images.${index}.alt`"
          >
            <UInput v-model="image.alt" />
          </UFormField>
          <div class="mt-1 flex flex-wrap gap-x-6">
            <button
              v-if="index"
              type="button"
              class="min-h-11 cursor-pointer underline underline-offset-4"
              @click="makeMain(index)"
            >
              Make main photo
            </button>
            <button
              type="button"
              class="min-h-11 cursor-pointer underline underline-offset-4"
              @click="images.splice(index, 1)"
            >
              Remove
            </button>
          </div>
        </div>
      </li>
    </ul>
    <UFormField
      class="mt-5"
      name="images"
      :label="uploading ? 'Uploading' : 'Add photos'"
      :error="problem || undefined"
    >
      <UInput
        type="file"
        accept="image/*"
        multiple
        :disabled="uploading || images.length >= MAX_PHOTOS"
        :ui="{ base: 'py-3' }"
        @change="add"
      />
    </UFormField>
    <p
      v-if="filled"
      class="mt-3"
    >
      This browser saves photos with the field colour behind them. If you change the colour, upload them again.
    </p>
  </fieldset>
</template>
