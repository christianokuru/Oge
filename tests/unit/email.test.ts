import { afterEach, expect, it, vi } from 'vitest'
import { composeEmail, sendEmails } from '../../server/utils/email'

const email = composeEmail({
  to: 'ada@example.com',
  subject: 'Your order',
  paragraphs: ['Thank you, <script>alert(1)</script>.\nSecond line'],
  link: { label: 'See your order', url: 'http://localhost:3000/orders/abc' }
})

afterEach(() => vi.restoreAllMocks())

it('escapes customer text in HTML and keeps a plain version', () => {
  expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;.<br>Second line')
  expect(email.html).not.toContain('<script>')
  expect(email.text).toContain('See your order: http://localhost:3000/orders/abc')
})

it('logs the subject but never the address when no key is set', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  await sendEmails({} as never, [email])
  expect(warn.mock.calls.flat().join(' ')).toContain('Your order')
  expect(warn.mock.calls.flat().join(' ')).not.toContain('ada@example.com')
})
