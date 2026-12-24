import type { ModuleOptions } from '@vite-pwa/nuxt'

/** Rules run in order and the first match wins. Private pages and the API are never stored. */
export const pwa: Partial<ModuleOptions> = {
  strategies: 'generateSW',
  // No update pop-up and no surprise reload during checkout: a new version starts once every tab is closed.
  registerType: 'prompt',
  manifest: {
    id: '/',
    name: 'Ogè watches',
    short_name: 'Ogè',
    description: 'Wrist watches named after places in Lagos.',
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#FFFFFF',
    background_color: '#FFFFFF',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ],
    shortcuts: [
      { name: 'Watches', url: '/watches' },
      { name: 'Bag', url: '/bag' }
    ]
  },
  generateSW: {
    // Styles and the offline page only. Scripts are kept as they are used, to spare mobile data.
    globPatterns: ['_nuxt/**/*.css', 'offline{.html,/index.html}'],
    // The module adds patterns of its own that may match nothing, which is an error otherwise.
    globStrict: false,
    // Must be set. The module's default, '/', is not precached here and would break the service worker.
    navigateFallback: null,
    cleanupOutdatedCaches: true,
    runtimeCaching: [
      { urlPattern: /\/api\//, handler: 'NetworkOnly' },
      {
        urlPattern: ({ request, sameOrigin, url }) => sameOrigin && request.mode === 'navigate' && /^\/(bag|checkout|orders|account|admin)(\/|$)/.test(url.pathname),
        handler: 'NetworkOnly',
        options: { precacheFallback: { fallbackURL: '/offline' } }
      },
      {
        urlPattern: ({ request, sameOrigin }) => sameOrigin && request.mode === 'navigate',
        handler: 'NetworkFirst',
        options: {
          cacheName: 'pages',
          networkTimeoutSeconds: 5,
          expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 7 },
          cacheableResponse: { statuses: [200] },
          precacheFallback: { fallbackURL: '/offline' }
        }
      },
      {
        // Both have names or contents that never change.
        urlPattern: ({ sameOrigin, url }) => sameOrigin && /^\/(_nuxt|fonts)\//.test(url.pathname),
        handler: 'CacheFirst',
        options: {
          cacheName: 'assets',
          expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 60 },
          cacheableResponse: { statuses: [200] }
        }
      },
      {
        urlPattern: ({ sameOrigin, url }) => sameOrigin && /^\/(images|media)\//.test(url.pathname),
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'images',
          expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30, purgeOnQuotaError: true },
          cacheableResponse: { statuses: [200] }
        }
      }
    ]
  }
}
