<template>
  <div class="px-gutter pt-5">
    <MinuteTrack
      :steps="3"
      :current="2"
      label="Checkout step"
    />
    <!-- Columns match where the track puts its long ticks: 0, 5 and 10 of 14. -->
    <ol class="mt-1 grid grid-cols-[5fr_5fr_4fr]">
      <li>
        <NuxtLink
          to="/bag"
          class="-my-2 inline-block py-2 underline underline-offset-4"
        >
          Bag
        </NuxtLink>
      </li>
      <li
        aria-current="step"
        class="font-medium"
      >
        Details
      </li>
      <li class="text-mute">
        Payment
      </li>
    </ol>
  </div>
</template>
