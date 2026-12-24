<script setup lang="ts">
const words = defineModel<string>({ required: true })
const { whenEmpty } = defineProps<{
  /** Shown by the browser when they try to go on without typing anything. */
  whenEmpty: string
}>()

const id = useId()
const input = useTemplateRef('input')
const problem = computed(() => engravingProblem(words.value))

watchEffect(() => {
  input.value?.setCustomValidity(problem.value || (words.value.trim() ? '' : whenEmpty))
}, { flush: 'post' })
onMounted(() => input.value?.focus())
</script>

<template>
  <div>
    <label
      :for="id"
      class="block font-medium"
    >Your words</label>
    <input
      :id="id"
      ref="input"
      v-model="words"
      type="text"
      autocomplete="off"
      :aria-invalid="Boolean(problem)"
      :aria-describedby="`${id}-help`"
      class="mt-1 min-h-12 w-full border border-ink bg-paper px-3"
    >
    <p
      :id="`${id}-help`"
      class="mt-2 flex justify-between gap-4 text-sm"
      :class="problem ? 'text-alert' : 'text-mute'"
    >
      <span aria-live="polite">{{ problem || 'A name, a date, a place. Check the spelling: we cut what you type.' }}</span>
      <span class="shrink-0 tabular-nums">{{ words.trim().length }} of {{ STORE.engravingMaxLength }}</span>
    </p>
  </div>
</template>
