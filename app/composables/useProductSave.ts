import { FetchError } from 'ofetch'
import type { NewProductInput } from '#shared/schemas/admin'

export interface SaveFailure {
  message: string
  /** Server messages by form field. */
  fields: Record<string, string>
}

/** Saves an admin product form, then returns to the list. A failure keeps what was typed. */
export function useProductSave(send: (input: NewProductInput) => Promise<unknown>) {
  const toast = useToast()
  const saving = ref(false)
  const failure = ref<SaveFailure>()

  async function save(input: NewProductInput) {
    saving.value = true
    failure.value = undefined
    try {
      await send(input)
      toast.add({ title: 'Saved' })
      await navigateTo('/admin/products')
    } catch (error) {
      failure.value = {
        message: errorMessage(error, 'Not saved. Check your connection and try again.'),
        fields: (error instanceof FetchError && error.data?.data?.fields) || {}
      }
    }
    saving.value = false
  }

  return { save, saving, failure }
}
