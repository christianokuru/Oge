import Stripe from 'stripe'
import { checkoutSchema } from '#shared/schemas/checkout'
import { startCheckout } from '../services/checkout'
import { quoteBag } from '../services/pricing'

export default defineEventHandler(async (event) => {
  await limitRequests(event, 'checkout')

  const { stripeSecretKey, public: { siteUrl, storeOpen } } = useRuntimeConfig(event)
  if (!storeOpen || !stripeSecretKey) {
    throw createError({ statusCode: 503, message: 'The shop is not taking orders yet. Your bag is saved for when it does.' })
  }

  const input = await readInput(event, checkoutSchema)
  const database = await useDatabase(event)
  const quote = await quoteBag(database, input)
  if (!quote.purchasable) {
    throw createError({ statusCode: 409, message: 'Something in your bag has just sold out. Check your bag and try again.' })
  }

  const user = await getUser(event)
  try {
    const url = await startCheckout({ database, stripe: createStripe(stripeSecretKey), siteUrl }, input, quote, user?.id)
    return { url }
  } catch (error) {
    if (!(error instanceof Stripe.errors.StripeError)) throw error
    // Never the message: Stripe can quote the customer's email in it.
    console.error('Stripe refused a checkout', error.type, error.code, error.requestId)
    throw createError({ statusCode: 503, message: 'We could not open the payment page. You have not been charged. Try again in a minute.' })
  }
})
