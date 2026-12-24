import * as h3 from 'h3'
import * as auth from '../../server/utils/auth'
import * as background from '../../server/utils/background'
import * as db from '../../server/utils/db'
import * as email from '../../server/utils/email'
import * as errors from '../../server/utils/errors'
import * as input from '../../server/utils/input'
import * as rateLimit from '../../server/utils/rate-limit'
import * as stripe from '../../server/utils/stripe'

export const config = {
  stripeSecretKey: 'sk_test_local',
  stripeWebhookSecret: 'whsec_local',
  betterAuthSecret: 'a-secret-used-only-by-the-test-suite',
  resendApiKey: '',
  emailFrom: '',
  public: { siteUrl: 'http://localhost:3000', storeOpen: true }
}

/** Nitro makes these available to every server file without an import. */
Object.assign(globalThis, h3, auth, background, db, email, errors, input, rateLimit, stripe, {
  useRuntimeConfig: () => config,
  defineNitroPlugin: (plugin: unknown) => plugin
})
