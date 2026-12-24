import Stripe from 'stripe'

/** The fetch client keeps local development on the same transport as Workers. */
export const createStripe = (secretKey: string) =>
  new Stripe(secretKey, { httpClient: Stripe.createFetchHttpClient(), timeout: 10_000, maxNetworkRetries: 1 })

/** Throws unless Stripe signed this exact body with our secret in the last five minutes. */
export const verifyStripeEvent = (body: string, signature: string, secret: string) =>
  Stripe.webhooks.constructEventAsync(body, signature, secret, undefined, Stripe.createSubtleCryptoProvider())
