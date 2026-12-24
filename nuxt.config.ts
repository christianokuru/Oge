const securityHeaders = {
  'Content-Security-Policy': [
    'default-src \'self\'',
    'script-src \'self\' \'unsafe-inline\'',
    'style-src \'self\' \'unsafe-inline\'',
    'img-src \'self\' data: blob:',
    'font-src \'self\'',
    'connect-src \'self\'',
    'form-action \'self\' https://checkout.stripe.com',
    'frame-ancestors \'none\'',
    'base-uri \'self\'',
    'object-src \'none\''
  ].join('; '),
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
}

// Public pages change only when the shop is edited. A new build must not reuse HTML that
// points at the previous build's scripts, so the cache is grouped by build.
const cachedPage = {
  cache: { swr: true, maxAge: 300, staleMaxAge: 3600, group: `pages-${Date.now().toString(36)}` }
}
const privatePage = { headers: { 'Cache-Control': 'private, no-store' } }

export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@nuxt/eslint'],
  devtools: { enabled: false },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      titleTemplate: '%s · Ogè',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#FFFFFF' }
      ],
      link: [
        { rel: 'preload', href: '/fonts/imbue.woff2', as: 'font', type: 'font/woff2', crossorigin: '' },
        { rel: 'preload', href: '/fonts/schibsted-grotesk.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }
      ]
    }
  },
  css: ['~/assets/css/main.css'],
  ui: { colorMode: false, fonts: false, experimental: { componentDetection: true } },

  runtimeConfig: {
    stripeSecretKey: '',
    stripeWebhookSecret: '',
    betterAuthSecret: '',
    resendApiKey: '',
    emailFrom: '',
    public: {
      siteUrl: 'http://localhost:3000',
      // While false: a preview notice shows, checkout is off and search engines are kept out.
      storeOpen: false,
      whatsapp: '',
      supportEmail: ''
    }
  },

  routeRules: {
    '/**': { headers: securityHeaders },
    '/fonts/**': { headers: { 'Cache-Control': 'public, max-age=31536000, immutable' } },
    '/images/**': { headers: { 'Cache-Control': 'public, max-age=2592000' } },
    '/bag': privatePage,
    '/checkout/**': privatePage,
    '/orders/**': privatePage,
    '/account/**': privatePage,
    '/admin/**': { ...privatePage, ssr: false }
  },
  compatibilityDate: '2026-12-01',

  nitro: {
    preset: 'cloudflare_module',
    cloudflare: { nodeCompat: true, deployConfig: false },
    // Optional C bindings that `pg` looks for. Workers use the plain JavaScript client.
    alias: { 'pg-native': 'unenv/mock/empty' }
  },

  $production: {
    routeRules: {
      '/': cachedPage,
      '/watches/**': cachedPage,
      '/straps/**': cachedPage,
      '/gifts': cachedPage,
      '/about': cachedPage,
      '/help/**': cachedPage,
      '/legal/**': cachedPage
    },
    nitro: {
      storage: { cache: { driver: 'cloudflare-kv-binding', binding: 'CACHE' } }
    }
  },

  typescript: { strict: true, typeCheck: false },
  eslint: { config: { stylistic: { commaDangle: 'never', braceStyle: '1tbs' } } }
})
