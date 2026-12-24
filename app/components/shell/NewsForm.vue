<script setup lang="ts">
const { email, state, message, subscribe } = useSubscribe()
</script>

<template>
  <form
    class="max-w-md"
    @submit.prevent="subscribe()"
  >
    <h2 class="display text-heading">
      New colours, first
    </h2>
    <p
      v-if="state === 'done'"
      class="mt-4"
      role="status"
    >
      You are on the list.
    </p>
    <template v-else>
      <label
        for="news-email"
        class="mt-4 block"
      >We write when there is a new watch. That is all.</label>
      <div class="mt-3 flex border-b border-paper focus-within:border-b-2">
        <input
          id="news-email"
          v-model="email"
          type="email"
          required
          autocomplete="email"
          placeholder="you@example.com"
          class="min-h-12 min-w-0 flex-1 bg-transparent placeholder:text-paper/60 focus-visible:outline-none"
        >
        <button
          type="submit"
          class="min-h-12 px-3 font-medium"
          :disabled="state === 'sending'"
        >
          Sign up
        </button>
      </div>
      <p
        v-if="message"
        class="mt-2"
        role="alert"
      >
        {{ message }}
      </p>
    </template>
  </form>
</template>
