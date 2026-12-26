import type { PlusCheckout } from '@nexustimer/contracts'
import { polarCheckoutUrl } from '@/shared/config/polar'

export interface Buyer {
  userId: string
  email?: string
  locale: string
  theme: 'light' | 'dark'
}

export function buildCheckoutUrl(base: string, { userId, email, locale, theme }: Buyer) {
  const url = new URL(base)
  const reference: PlusCheckout = { reference_id: userId }
  for (const [name, value] of Object.entries({ ...reference, locale, theme })) url.searchParams.set(name, value)
  if (email) url.searchParams.set('customer_email', email)
  return url.toString()
}

export function openCheckout(buyer: Buyer) {
  if (!polarCheckoutUrl || !navigator.onLine) return false
  window.location.assign(buildCheckoutUrl(polarCheckoutUrl, buyer))
  return true
}

export function isBackFromPaying() {
  return new URLSearchParams(window.location.search).get('checkout') === 'paid'
}

export function forgetPayment() {
  window.history.replaceState(window.history.state, '', window.location.pathname)
}
