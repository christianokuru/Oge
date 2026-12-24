/** How customers reach the shop: WhatsApp if there is a number, otherwise email. Null until one is set. */
export function useContact() {
  const { whatsapp, supportEmail } = useRuntimeConfig().public
  if (whatsapp) return { href: `https://wa.me/${whatsapp}`, label: 'Message us on WhatsApp' }
  if (supportEmail) return { href: `mailto:${supportEmail}`, label: 'Email us' }
  return null
}
