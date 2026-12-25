import type { Plus } from '@nexustimer/contracts'
import { type Buyer, closeCheckout, openCheckout } from './paddle'
import { waitForPlus } from './waitForPlus'

export type Purchase = { status: 'closed' | 'failed' | 'pending' } | { status: 'active'; plus: Plus }

export async function purchasePlus(buyer: Buyer, onPaid: () => void): Promise<Purchase> {
  const result = await openCheckout(buyer)
  if (result !== 'paid') return { status: result }

  onPaid()
  const plus = await waitForPlus(buyer.userId)
  closeCheckout()
  return plus ? { status: 'active', plus } : { status: 'pending' }
}
