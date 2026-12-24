export default defineAppConfig({
  ui: {
    colors: { primary: 'neutral', neutral: 'neutral' },
    button: {
      slots: { base: 'justify-center font-medium cursor-pointer disabled:cursor-not-allowed' },
      variants: { size: { xl: { base: 'min-h-13 px-6 text-base' } } },
      defaultVariants: { size: 'xl' }
    },
    input: { slots: { root: 'w-full', base: 'min-h-12 text-base' }, defaultVariants: { size: 'xl' } },
    textarea: { slots: { root: 'w-full', base: 'text-base' }, defaultVariants: { size: 'xl' } },
    select: { slots: { base: 'w-full min-h-12 text-base' }, defaultVariants: { size: 'xl' } },
    formField: { slots: { label: 'text-base font-medium', error: 'text-alert' }, defaultVariants: { size: 'xl' } }
  }
})
