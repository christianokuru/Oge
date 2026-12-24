import type { FormError } from '@nuxt/ui'
import type { CheckoutInput } from '#shared/schemas/checkout'

const STORAGE_KEY = 'oge-checkout'

const emptyDetails = () => ({
  country: '',
  recipient: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  region: '',
  postcode: '',
  isGift: false,
  giftNote: '',
  email: ''
})

export type CheckoutDetails = ReturnType<typeof emptyDetails>

/** What the customer types, kept for this tab so returning from Stripe loses nothing. */
export function useCheckoutDetails() {
  const { zone, giftBox, quoteInput } = useBag()
  const details = reactive(emptyDetails())

  const order = computed(() => {
    const { region, postcode } = addressFormat(details.country)
    return {
      ...quoteInput.value,
      country: details.country,
      recipient: details.recipient,
      phone: details.phone,
      line1: details.line1,
      line2: details.line2 || undefined,
      city: details.city,
      region: zone.value === 'lagos' ? 'Lagos' : (region && details.region) || undefined,
      postcode: (postcode && details.postcode) || undefined,
      giftNote: (details.isGift && details.giftNote) || undefined,
      email: details.email
    }
  })

  /** The schema checks these too, but only once every other field is right. Show them straight away. */
  function validate(state: Partial<CheckoutInput>): FormError[] {
    return state.country ? missingAddressParts(state) : [{ name: 'country', message: 'Choose a country' }]
  }

  function restore() {
    try {
      Object.assign(details, JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}'))
    } catch {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  function matchCountryToZone() {
    if (!zone.value) return
    const countries: readonly string[] = DELIVERY_ZONES[zone.value].countries
    if (countries.length === 1) details.country = countries[0]!
    else if (!countries.includes(details.country)) details.country = ''
  }

  onMounted(() => {
    restore()
    matchCountryToZone()
  })
  watch(zone, matchCountryToZone)
  watch(giftBox, chosen => details.isGift ||= chosen)
  watch(details, () => sessionStorage.setItem(STORAGE_KEY, JSON.stringify(details)))

  return { details, order, validate }
}

export const forgetCheckoutDetails = () => sessionStorage.removeItem(STORAGE_KEY)
