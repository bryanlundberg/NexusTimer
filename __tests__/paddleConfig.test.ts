import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

async function configFor(env: Record<string, string>) {
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value)
  return (await import('@/shared/config/paddle')).paddleConfig
}

const keys = (token: string) => ({
  NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: token,
  NEXT_PUBLIC_PADDLE_PRICE_ID: 'pri_plus'
})

beforeEach(() => {
  vi.resetModules()
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('paddle config', () => {
  it('keeps payments off until both keys are set', async () => {
    expect(await configFor({ ...keys(''), NODE_ENV: 'production' })).toBeNull()

    vi.resetModules()
    expect(await configFor({ ...keys('live_1'), NEXT_PUBLIC_PADDLE_PRICE_ID: '' })).toBeNull()
  })

  it('uses the sandbox with a test token, but never in production', async () => {
    expect(await configFor({ ...keys('test_1'), NODE_ENV: 'development' })).toEqual({
      token: 'test_1',
      priceId: 'pri_plus',
      isSandbox: true
    })

    vi.resetModules()
    expect(await configFor({ ...keys('test_1'), NODE_ENV: 'production' })).toBeNull()
  })

  it('charges for real only with a live token', async () => {
    expect(await configFor({ ...keys('live_1'), NODE_ENV: 'production' })).toEqual({
      token: 'live_1',
      priceId: 'pri_plus',
      isSandbox: false
    })
  })
})
