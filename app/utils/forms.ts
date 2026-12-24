import type { Form } from '@nuxt/ui'

/**
 * Removes a field's error as soon as someone starts to fix it. Left until blur, the error
 * vanishes during the click on the submit button, the button moves up and the click is lost.
 */
export function clearErrorOnInput(form: Pick<Form<object>, 'clear'> | null, event: Event) {
  form?.clear((event.target as HTMLInputElement).name)
}
