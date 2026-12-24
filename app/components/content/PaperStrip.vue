<template>
  <svg
    viewBox="0 0 320 110"
    role="img"
    aria-label="A strip of paper laid along a ruler. The pen mark lines up with 16.5 centimetres."
    class="w-full"
  >
    <rect
      x="10"
      y="20"
      width="300"
      height="26"
      fill="#C8D06B"
    />
    <path
      d="M274 14 V52"
      stroke="var(--color-ink)"
      stroke-width="2.5"
    />
    <g stroke="var(--color-ink)">
      <path d="M10 56 H310" />
      <path
        v-for="tick in 37"
        :key="tick"
        :d="`M${10 + (tick - 1) * 8} 56 v${tick % 2 ? 14 : 7}`"
      />
    </g>
    <g
      font-size="11"
      text-anchor="middle"
      fill="var(--color-ink)"
    >
      <text
        v-for="cm in [0, 5, 10, 15]"
        :key="cm"
        :x="10 + cm * 16"
        y="86"
      >{{ cm }}</text>
    </g>
  </svg>
</template>
