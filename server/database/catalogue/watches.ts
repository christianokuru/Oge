import { shots, specs, type NewProduct } from './types'

/** Sample range. Replace specs, prices and stock with the real ones before opening the store. */
interface Family {
  family: string
  name: string
  story: string
  price: number
  specs: Record<string, string>
  colours: {
    slug: string
    colour: string
    tagline: string
    stock: number
    field: string
    fieldText: 'ink' | 'paper'
    strap: string
  }[]
}

const FAMILIES: Family[] = [
  {
    family: 'third-mainland',
    name: 'Third Mainland',
    price: 39000,
    story: 'Third Mainland Bridge joins two halves of Lagos. This one joins two time zones. The main hands keep the time where you are. The fourth hand keeps the time at home, so you know whether it is a good moment to call your mother.',
    specs: {
      'Case': '40mm steel, 12mm thick',
      'Movement': 'Automatic, second time zone',
      'Crystal': 'Domed sapphire',
      'Water resistance': '100 metres',
      'Lug width': '18mm'
    },
    colours: [
      { slug: 'third-mainland-night', colour: 'Night', tagline: 'Black dial. Two time zones, one glance.', stock: 14, field: '#C9CED1', fieldText: 'ink', strap: 'Steel bracelet' },
      { slug: 'third-mainland-palm', colour: 'Palm', tagline: 'Deep green dial. Home time in plain sight.', stock: 9, field: '#C8D06B', fieldText: 'ink', strap: 'Steel bracelet' }
    ]
  },
  {
    family: 'balogun',
    name: 'Balogun',
    price: 16000,
    story: 'Balogun Market has no time for a watch you have to squint at. So the numerals are big, the case is small, and the strap can take a day of being pulled at. Wear it to work, wear it to haggle.',
    specs: {
      'Case': '36mm steel, 10mm thick',
      'Movement': 'Quartz, three hands',
      'Crystal': 'Flat sapphire',
      'Water resistance': '100 metres',
      'Lug width': '18mm'
    },
    colours: [
      { slug: 'balogun-danfo', colour: 'Danfo', tagline: 'Yellow dial, striped strap. You know the bus.', stock: 22, field: '#141412', fieldText: 'paper', strap: 'Black canvas, yellow stripes' },
      { slug: 'balogun-indigo', colour: 'Indigo', tagline: 'The blue of a well-used adire pot.', stock: 17, field: '#F5BD1F', fieldText: 'ink', strap: 'Indigo canvas' },
      { slug: 'balogun-chalk', colour: 'Chalk', tagline: 'Black on white. Nothing to work out.', stock: 0, field: '#E4523B', fieldText: 'ink', strap: 'Cream canvas' }
    ]
  },
  {
    family: 'marina',
    name: 'Marina',
    price: 24000,
    story: 'Marina is where Lagos puts on a good shirt. The case is thin enough to disappear under a cuff, the markers are applied by hand, and there is no date window, because at dinner nobody should be checking.',
    specs: {
      'Case': '38mm steel, 7.5mm thick',
      'Movement': 'Quartz, sweeping seconds',
      'Crystal': 'Domed sapphire',
      'Water resistance': '50 metres',
      'Lug width': '18mm'
    },
    colours: [
      { slug: 'marina-laterite', colour: 'Laterite', tagline: 'The red of the road after rain.', stock: 12, field: '#BFD3DC', fieldText: 'ink', strap: 'Dark brown leather' },
      { slug: 'marina-lagoon', colour: 'Lagoon', tagline: 'A blue-green that changes with the light.', stock: 3, field: '#F0A58F', fieldText: 'ink', strap: 'Black leather' },
      { slug: 'marina-salt', colour: 'Salt', tagline: 'Pale silver. Goes with everything you own.', stock: 18, field: '#1F4E52', fieldText: 'paper', strap: 'Tan leather' }
    ]
  },
  {
    family: 'broad-street',
    name: 'Broad Street',
    price: 18500,
    story: 'Broad Street is the old money end of the island: narrow, upright, a little formal. So is this. A small rectangle on a leather strap, for people who dress with intent and arrive on time.',
    specs: {
      'Case': '28 by 36mm, gold-tone steel, 7mm thick',
      'Movement': 'Quartz, two hands',
      'Crystal': 'Flat sapphire',
      'Water resistance': '30 metres',
      'Lug width': '18mm'
    },
    colours: [
      { slug: 'broad-street-oxblood', colour: 'Oxblood', tagline: 'Dark red, gold edge. Dressed for it.', stock: 11, field: '#E9B7C0', fieldText: 'ink', strap: 'Oxblood leather' },
      { slug: 'broad-street-ivory', colour: 'Ivory', tagline: 'Warm ivory, gold edge. Quietly pleased.', stock: 8, field: '#5A1620', fieldText: 'paper', strap: 'Tan leather' }
    ]
  }
]

export const watches: NewProduct[] = FAMILIES.flatMap(family =>
  family.colours.map(({ strap, ...colour }) => ({
    ...colour,
    kind: 'watch' as const,
    family: family.family,
    name: family.name,
    story: family.story,
    price: family.price,
    currency: 'usd',
    engravable: true,
    images: shots(colour.slug, `${family.name} in ${colour.colour}`, ['front', 'angle', 'detail', 'back']),
    specs: specs({ ...family.specs, Strap: strap })
  }))
).map((watch, position) => ({ ...watch, position }))
