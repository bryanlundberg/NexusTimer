import { afterEach, describe, expect, it, vi } from 'vitest'
import { buildCheckoutUrl, isBackFromPaying, openCheckout } from '@/features/buy-plus/lib/polar'

vi.mock('@/shared/config/polar', () => ({ polarCheckoutUrl: 'https://buy.polar.sh/polar_cl_1' }))

const buyer = { userId: 'user-1', email: 'ana@test.dev', locale: 'es', theme: 'dark' as const }

afterEach(() => {
  vi.restoreAllMocks()
  window.history.replaceState(null, '', '/')
})

describe('polar checkout', () => {
  it('names the account, its email, its language and its theme', () => {
    const url = new URL(buildCheckoutUrl('https://buy.polar.sh/polar_cl_1', buyer))

    expect(url.origin + url.pathname).toBe('https://buy.polar.sh/polar_cl_1')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      reference_id: 'user-1',
      customer_email: 'ana@test.dev',
      locale: 'es',
      theme: 'dark'
    })
  })

  it('leaves the email out when it is not known', () => {
    const url = new URL(buildCheckoutUrl('https://buy.polar.sh/polar_cl_1', { ...buyer, email: undefined }))

    expect(url.searchParams.has('customer_email')).toBe(false)
  })

  it('stays in the app without connection', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)

    expect(openCheckout(buyer)).toBe(false)
  })

  it('knows when someone comes back from paying', () => {
    expect(isBackFromPaying()).toBe(false)

    window.history.replaceState(null, '', '/es/account/style?checkout=paid')
    expect(isBackFromPaying()).toBe(true)
  })
})
