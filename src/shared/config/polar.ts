const isProduction = process.env.NODE_ENV === 'production'
const url = isProduction
  ? process.env.NEXT_PUBLIC_POLAR_CHECKOUT_URL
  : process.env.NEXT_PUBLIC_POLAR_SANDBOX_CHECKOUT_URL
const isMixedUp = !!url && url.startsWith('https://sandbox') === isProduction

export const polarCheckoutUrl = url && !isMixedUp ? url : null
