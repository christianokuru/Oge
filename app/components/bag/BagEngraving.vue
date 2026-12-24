<script setup lang="ts">
const { words, unavailable } = defineProps<{ words: string, unavailable: boolean }>()
/** Empty words mean no engraving. */
const emit = defineEmits<{ change: [words: string] }>()

const editing = ref(false)
const draft = ref('')

const changeButton = useTemplateRef('changeButton')

function edit() {
  draft.value = words
  editing.value = true
}

async function close() {
  editing.value = false
  await nextTick()
  changeButton.value?.focus()
}

function save(next: string) {
  emit('change', next)
  close()
}
</script>

<template>
  <form
    v-if="editing"
    class="mt-3"
    @submit.prevent="save(draft.trim())"
  >
    <ProductEngravingField
      v-model="draft"
      when-empty="Type the words you want, or choose no engraving."
    />
    <div class="mt-3 flex flex-wrap items-center gap-x-5">
      <UButton type="submit">
        Save words
      </UButton>
      <button
        type="button"
        class="min-h-11 underline underline-offset-4"
        @click="save('')"
      >
        No engraving
      </button>
      <button
        type="button"
        class="min-h-11 underline underline-offset-4"
        @click="close"
      >
        Cancel
      </button>
    </div>
  </form>
  <div
    v-else-if="unavailable"
    role="alert"
    class="mt-2 text-alert"
  >
    We cannot engrave this one with “{{ words }}”.
    <button
      type="button"
      class="min-h-11 font-medium underline underline-offset-4"
      @click="save('')"
    >
      Take it without engraving
    </button>
  </div>
  <div
    v-else
    class="mt-1 wrap-break-word text-mute"
  >
    Engraved “{{ words }}”, {{ formatMoney(STORE.engravingPrice, STORE.currency) }}
    <button
      ref="changeButton"
      type="button"
      class="block min-h-11 text-ink underline underline-offset-4"
      @click="edit"
    >
      Change the words
    </button>
  </div>
</template>
