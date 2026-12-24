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

/** Address parts this country needs that are still empty, with what people there call them. */
export function missingAddressParts(address: { country?: string, region?: string, postcode?: string }) {
  const { region, postcode } = addressFormat(address.country ?? '')
  return [
    ...(region && !address.region?.trim() ? [{ name: 'region', label: region }] : []),
    ...(postcode && !address.postcode?.trim() ? [{ name: 'postcode', label: postcode }] : [])
  ].map(({ name, label }) => ({ name, message: `${label} is needed for delivery` }))
}
