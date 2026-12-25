import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/shared/config/paddle', () => ({
  paddleConfig: { token: 'test_1', priceId: 'pri_plus', isSandbox: true }
}))

const buyer = { userId: 'user-1', email: 'ana@test.dev', locale: 'es', theme: 'dark' as const }

const scripts = () => document.querySelectorAll('script[src*="cdn.paddle.com"]')

async function setup() {
  const { openCheckout } = await import('@/features/buy-plus/lib/paddle')
  let callback: (event: { name: string }) => void = () => {}
  const emit = (name: string) => callback({ name })
  const paddle = {
    Environment: { set: vi.fn() },
    Initialize: vi.fn((options: { eventCallback: typeof callback }) => {
      callback = options.eventCallback
    }),
    Checkout: { open: vi.fn(), close: vi.fn(() => emit('checkout.closed')) }
  }

  const start = async (changes: Partial<Omit<typeof buyer, 'theme'>> = {}) => {
    const opened = paddle.Checkout.open.mock.calls.length
    const result = openCheckout({ ...buyer, ...changes })
    if (!window.Paddle) {
      window.Paddle = paddle
      scripts()[0]?.dispatchEvent(new Event('load'))
    }
    await vi.waitFor(() => expect(paddle.Checkout.open).toHaveBeenCalledTimes(opened + 1))
    return { result }
  }

  return { openCheckout, start, paddle, emit }
}

beforeEach(() => {
  vi.resetModules()
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  for (const script of scripts()) script.remove()
  delete window.Paddle
  vi.restoreAllMocks()
})

describe('paddle checkout', () => {
  it('opens the payment for this account, in its language and theme', async () => {
    const { start, paddle, emit } = await setup()

    const { result } = await start()
    emit('checkout.loaded')
    emit('checkout.completed')

    expect(await result).toBe('paid')
    expect(paddle.Environment.set).toHaveBeenCalledWith('sandbox')
    expect(paddle.Initialize).toHaveBeenCalledWith(expect.objectContaining({ token: 'test_1' }))
    expect(paddle.Checkout.open).toHaveBeenCalledWith({
      items: [{ priceId: 'pri_plus', quantity: 1 }],
      customer: { email: 'ana@test.dev' },
      customData: { userId: 'user-1' },
      settings: expect.objectContaining({ displayMode: 'overlay', locale: 'es', theme: 'dark' })
    })
  })

  it.each([
    ['zh', 'zh-Hans'],
    ['pt', 'pt-BR'],
    ['uk', undefined]
  ])('names the language %s the way paddle does', async (locale, expected) => {
    const { start, paddle } = await setup()

    await start({ locale })

    expect(paddle.Checkout.open.mock.calls[0]?.[0].settings.locale).toBe(expected)
  })

  it('downloads and starts paddle only once', async () => {
    const { start, paddle, emit } = await setup()

    for (let round = 0; round < 2; round++) {
      const { result } = await start()
      emit('checkout.closed')
      expect(await result).toBe('closed')
    }

    expect(paddle.Initialize).toHaveBeenCalledTimes(1)
    expect(scripts()).toHaveLength(1)
  })

  it('can be tried again after the download fails', async () => {
    const { openCheckout, start, emit } = await setup()

    const failed = openCheckout(buyer)
    scripts()[0]?.dispatchEvent(new Event('error'))
    expect(await failed).toBe('failed')
    expect(scripts()).toHaveLength(0)

    const { result } = await start()
    emit('checkout.completed')
    expect(await result).toBe('paid')
  })

  it('takes the window away when paddle cannot open the payment', async () => {
    const { start, paddle, emit } = await setup()

    const { result } = await start()
    emit('checkout.error')

    expect(await result).toBe('failed')
    expect(paddle.Checkout.close).toHaveBeenCalled()
  })

  it('leaves later errors to paddle, where the person can still pay', async () => {
    const { start, paddle, emit } = await setup()

    const { result } = await start()
    emit('checkout.loaded')
    emit('checkout.error')
    expect(paddle.Checkout.close).not.toHaveBeenCalled()

    emit('checkout.completed')
    expect(await result).toBe('paid')
  })
})
