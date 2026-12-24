import { shots, specs, type NewProduct } from './types'

const STRAPS = [
  { slug: 'strap-tan-leather', name: 'Tan leather strap', colour: 'Tan', price: 4500, stock: 40, material: 'Vegetable-tanned leather', tagline: 'Darkens the more you wear it.' },
  { slug: 'strap-black-leather', name: 'Black leather strap', colour: 'Black', price: 4500, stock: 35, material: 'Vegetable-tanned leather', tagline: 'For the evening, or every day.' },
  { slug: 'strap-olive-canvas', name: 'Olive canvas strap', colour: 'Olive', price: 3000, stock: 50, material: 'Cotton canvas', tagline: 'Light, tough and quick to dry.' },
  { slug: 'strap-steel-bracelet', name: 'Steel bracelet', colour: 'Steel', price: 7500, stock: 20, material: 'Brushed and polished steel', tagline: 'Makes any of them a different watch.' }
]

export const straps: NewProduct[] = STRAPS.map(({ material, ...strap }, index) => ({
  ...strap,
  kind: 'strap' as const,
  family: 'straps',
  story: 'A second strap is the cheapest way to own a second watch. Quick-release pins, so you can change it at the table without a tool.',
  currency: 'usd',
  field: '#F1F1EE',
  fieldText: 'ink' as const,
  images: shots(strap.slug, strap.name, ['front', 'angle']),
  specs: specs({ Material: material, Width: '18mm', Fits: 'Every Ogè watch', Pins: 'Quick release' }),
  position: 100 + index
}))
