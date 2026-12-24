/** What customers and staff call an order: 42 becomes OG-00042. */
export const orderNumber = (number: number) => `OG-${String(number).padStart(5, '0')}`
