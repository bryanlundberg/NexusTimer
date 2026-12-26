import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const SANDBOX = 'https://sandbox-api.polar.sh/v1/checkout-links/polar_cl_1/redirect'
const LIVE = 'https://buy.polar.sh/polar_cl_1'

async function urlFor(mode: string, { live = LIVE, sandbox = SANDBOX } = {}) {
  vi.stubEnv('NEXT_PUBLIC_POLAR_CHECKOUT_URL', live)
  vi.stubEnv('NEXT_PUBLIC_POLAR_SANDBOX_CHECKOUT_URL', sandbox)
  vi.stubEnv('NODE_ENV', mode)
  return (await import('@/shared/config/polar')).polarCheckoutUrl
}

beforeEach(() => {
  vi.resetModules()
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('polar config', () => {
  it('picks the link of each environment when both are set', async () => {
    expect(await urlFor('development')).toBe(SANDBOX)
    vi.resetModules()
    expect(await urlFor('production')).toBe(LIVE)
  })

  it('keeps payments off until the live link is set, even with the sandbox one', async () => {
    expect(await urlFor('production', { live: '' })).toBeNull()
  })

  it('never uses the sandbox link in production', async () => {
    expect(await urlFor('production', { live: SANDBOX })).toBeNull()
  })

  it('never charges for real while developing', async () => {
    expect(await urlFor('development', { sandbox: '' })).toBeNull()
    vi.resetModules()
    expect(await urlFor('development', { sandbox: LIVE })).toBeNull()
  })
})
