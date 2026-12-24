<template>
  <div
    aria-busy="true"
    aria-label="Loading"
    class="space-y-3"
  >
    <USkeleton
      v-for="row in 6"
      :key="row"
      class="h-18 bg-wash"
    />
  </div>
</template>
