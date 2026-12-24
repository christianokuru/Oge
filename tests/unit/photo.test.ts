import { describe, expect, it } from 'vitest'
import { photoUrl } from '../../shared/utils/photo'

describe('photoUrl', () => {
  it('versions our renders, so a new render replaces a cached one', () => {
    expect(photoUrl('/images/products/marina-salt/front', 960)).toMatch(/^\/images\/products\/marina-salt\/front-960\.webp\?v=\d+$/)
  })

  it('leaves uploaded photos alone', () => {
    expect(photoUrl('/media/products/abc', 480)).toBe('/media/products/abc-480.webp')
  })
})
