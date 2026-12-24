import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    'max-lines': ['error', { max: 200 }],
    'vue/multi-word-component-names': 'off',
    '@stylistic/quotes': ['error', 'single', { avoidEscape: true }],
    'no-console': ['error', { allow: ['warn', 'error'] }]
  }
})
