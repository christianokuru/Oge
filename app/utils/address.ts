/** Which address parts a courier needs, and what people there call them. */
interface AddressFormat {
  region?: string
  postcode?: string
}

const FORMATS: Record<string, AddressFormat> = {
  NG: { region: 'State' },
  US: { region: 'State', postcode: 'ZIP code' },
  CA: { region: 'Province', postcode: 'Postal code' },
  IE: { postcode: 'Eircode' }
}

export const addressFormat = (country: string): AddressFormat => country ? FORMATS[country] ?? { postcode: 'Postcode' } : {}

export const countryName = (country: string) => new Intl.DisplayNames('en-GB', { type: 'region' }).of(country) ?? country
