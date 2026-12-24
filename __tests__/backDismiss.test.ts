import { registerBackDismiss } from '@/shared/lib/backDismiss'

function setPointer(coarse: boolean) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: coarse }) as unknown as typeof window.matchMedia
}

function nextPopState() {
  return new Promise<void>((resolve) => {
    window.addEventListener('popstate', () => setTimeout(resolve, 0), { once: true })
  })
}

async function flush() {
  await Promise.resolve()
}

function depth() {
  return window.history.state?.__overlayDepth ?? 0
}

describe('registerBackDismiss', () => {
  beforeEach(() => {
    setPointer(true)
  })

  it('does nothing on fine pointers', async () => {
    setPointer(false)
    const length = window.history.length
    const release = registerBackDismiss(vi.fn())
    await flush()
    expect(window.history.length).toBe(length)
    release()
  })

  it('closes the overlay when the user goes back', async () => {
    const close = vi.fn()
    const release = registerBackDismiss(close)
    await flush()
    expect(depth()).toBe(1)

    const popped = nextPopState()
    window.history.back()
    await popped

    expect(close).toHaveBeenCalledTimes(1)
    expect(depth()).toBe(0)
    release()
  })

  it('leaves history alone when closed some other way', async () => {
    const close = vi.fn()
    const release = registerBackDismiss(close)
    await flush()
    const length = window.history.length

    release()
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(close).not.toHaveBeenCalled()
    expect(window.history.length).toBe(length)
    expect(depth()).toBe(1)
  })

  it('reuses the leftover entry for a navigation that follows the close', async () => {
    window.history.pushState({}, '', '/page')
    const release = registerBackDismiss(vi.fn())
    await flush()
    const length = window.history.length

    release()
    window.history.pushState({ page: 'next' }, '', '/next')

    expect(window.location.pathname).toBe('/next')
    expect(window.history.length).toBe(length)
    expect(depth()).toBe(0)

    const popped = nextPopState()
    window.history.back()
    await popped
    expect(window.location.pathname).toBe('/page')
    expect(depth()).toBe(0)
  })

  it('skips the leftover entry when the user goes back', async () => {
    window.history.pushState({}, '', '/before')
    window.history.pushState({}, '', '/page')
    const release = registerBackDismiss(vi.fn())
    await flush()
    release()

    window.history.back()
    await vi.waitFor(() => expect(window.location.pathname).toBe('/before'))
  })

  it('keeps the overlay depth when the current entry is replaced', async () => {
    const release = registerBackDismiss(vi.fn())
    await flush()

    window.history.replaceState({ app: true }, '')

    expect(window.history.state).toEqual({ app: true, __overlayDepth: 1 })
    release()
  })

  it('reuses the entry when one overlay replaces another', async () => {
    const releaseFirst = registerBackDismiss(vi.fn())
    await flush()
    const length = window.history.length

    releaseFirst()
    const close = vi.fn()
    const releaseSecond = registerBackDismiss(close)
    await flush()

    expect(window.history.length).toBe(length)
    expect(depth()).toBe(1)

    const popped = nextPopState()
    window.history.back()
    await popped
    expect(close).toHaveBeenCalledTimes(1)
    releaseSecond()
  })

  it('closes only the top overlay per back press', async () => {
    const closeOuter = vi.fn()
    const closeInner = vi.fn()
    const releaseOuter = registerBackDismiss(closeOuter)
    const releaseInner = registerBackDismiss(closeInner)
    await flush()
    expect(depth()).toBe(2)

    let popped = nextPopState()
    window.history.back()
    await popped
    expect(closeInner).toHaveBeenCalledTimes(1)
    expect(closeOuter).not.toHaveBeenCalled()
    releaseInner()

    popped = nextPopState()
    window.history.back()
    await popped
    expect(closeOuter).toHaveBeenCalledTimes(1)
    releaseOuter()
  })

  it('closes the outer overlay after the inner one was closed by hand', async () => {
    const closeOuter = vi.fn()
    const releaseOuter = registerBackDismiss(closeOuter)
    const releaseInner = registerBackDismiss(vi.fn())
    await flush()
    releaseInner()
    await flush()

    window.history.back()
    await vi.waitFor(() => expect(closeOuter).toHaveBeenCalledTimes(1))
    expect(depth()).toBe(0)
    releaseOuter()
  })

  it('still skips the leftover entry when the router rewrites it first', async () => {
    const rewrite = () => window.history.replaceState({ ...window.history.state }, '')
    window.addEventListener('popstate', rewrite, { capture: true })
    const closeOuter = vi.fn()
    const releaseOuter = registerBackDismiss(closeOuter)
    const releaseInner = registerBackDismiss(vi.fn())
    await flush()
    releaseInner()

    window.history.back()
    await vi.waitFor(() => expect(closeOuter).toHaveBeenCalledTimes(1))
    window.removeEventListener('popstate', rewrite, { capture: true })
    releaseOuter()
  })

  it('leaves history alone when the page navigated while open', async () => {
    const release = registerBackDismiss(vi.fn())
    await flush()

    window.history.pushState({}, '', '/other')
    const length = window.history.length
    release()
    await flush()
    await new Promise((resolve) => setTimeout(resolve, 20))

    expect(window.history.length).toBe(length)
    expect(window.location.pathname).toBe('/other')
  })
})
