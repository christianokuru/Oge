import { eq } from 'drizzle-orm'
import { afterAll, beforeEach, expect, it } from 'vitest'
import { user } from '../../server/database/schema'
import { request, signUp } from '../support/app'
import { database, reset } from '../support/data'

const WIDTHS = [480, 960, 1600]
interface Stored { bytes: Uint8Array, httpMetadata: { contentType: string } }
const stored = new Map<string, Stored>()
const MEDIA = {
  put: async (key: string, bytes: Uint8Array, { httpMetadata }: Pick<Stored, 'httpMetadata'>) => stored.set(key, { bytes, httpMetadata }),
  get: async (key: string) => {
    const file = stored.get(key)
    return file ? { size: file.bytes.length, httpMetadata: file.httpMetadata, body: new Blob([file.bytes as BlobPart]).stream() } : null
  }
}
const worker = () => ({ cloudflare: { env: { MEDIA } } })

let cookie = ''
beforeEach(async () => {
  await reset()
  stored.clear()
  cookie = await signUp('staff@example.com')
  await database.update(user).set({ role: 'admin' }).where(eq(user.email, 'staff@example.com'))
})
afterAll(() => database.$client.end())

function webp(size = 64) {
  const bytes = new Uint8Array(size)
  bytes.set(new TextEncoder().encode('RIFF'), 0)
  new DataView(bytes.buffer).setUint32(4, size - 8, true)
  bytes.set(new TextEncoder().encode('WEBPVP8 '), 8)
  return bytes
}

const jpeg = () => new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0, ...Array(60).fill(0), 0xFF, 0xD9])

async function upload(file: Uint8Array, context: Record<string, unknown> = worker()) {
  const form = new FormData()
  for (const width of WIDTHS) form.append(String(width), new Blob([file as BlobPart], { type: 'text/html' }), '../../evil.html')
  const encoded = new Response(form)
  const body = await encoded.arrayBuffer()
  const headers = { cookie, 'content-type': encoded.headers.get('content-type')!, 'content-length': String(body.byteLength) }
  return request('/api/admin/uploads', { method: 'POST', headers, body }, context)
}

it.each([
  ['image/webp', webp()],
  ['image/jpeg', jpeg()]
])('stores three widths under a key it chose, and serves them as %s', async (type, file) => {
  const { base } = await (await upload(file)).json()
  expect(base).toMatch(/^\/media\/products\/[a-f0-9-]{36}$/)
  expect([...stored.keys()]).toEqual(WIDTHS.map(width => `${base.slice('/media/'.length)}-${width}.webp`))

  const photo = await request(`${base}-960.webp`, {}, worker())
  expect(photo.headers.get('content-type')).toBe(type)
  expect(photo.headers.get('cache-control')).toContain('immutable')
  expect((await photo.arrayBuffer()).byteLength).toBe(file.length)
  expect((await request('/media/secrets.txt', {}, worker())).status).toBe(404)
})

it('never serves a type it does not know', async () => {
  const key = 'products/00000000-0000-4000-8000-000000000000-960.webp'
  stored.set(key, { bytes: webp(), httpMetadata: { contentType: 'text/html' } })
  expect((await request(`/media/${key}`, {}, worker())).status).toBe(404)
})

it('refuses files that are not photos, cut short or too large', async () => {
  const html = new TextEncoder().encode('<script>alert(1)</script>'.repeat(4))
  expect((await upload(html)).status).toBe(400)
  expect((await upload(webp().subarray(0, 40))).status).toBe(400)
  expect((await upload(jpeg().subarray(0, 40))).status).toBe(400)
  expect((await upload(webp(2_000_001))).status).toBe(400)
  expect((await upload(webp(3_000_000))).status).toBe(413)
  expect(stored.size).toBe(0)
})

it('answers 503 when there is no photo storage', async () => {
  expect((await upload(webp(), {})).status).toBe(503)
})
