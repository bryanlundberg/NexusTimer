import { act, render, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useCycle } from '@/widgets/landing/model/useCycle'
import { ReducedMotionContext, useMotionPreference } from '@/widgets/landing/model/useLandingReducedMotion'

function Cycle() {
  return <span>{useCycle(3, 100, true)}</span>
}

describe('landing reduced motion', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('hydrates with the server snapshot and then follows the media query', () => {
    const media = Object.assign(new EventTarget(), { matches: true })
    vi.stubGlobal('matchMedia', () => media)
    const seen: boolean[] = []

    const { result } = renderHook(
      () => {
        const reduce = useMotionPreference()
        seen.push(reduce)
        return reduce
      },
      { hydrate: true }
    )
    expect(seen[0]).toBe(false)
    expect(result.current).toBe(true)

    act(() => {
      media.matches = false
      media.dispatchEvent(new Event('change'))
    })
    expect(result.current).toBe(false)
  })

  it('pauses the cycle while motion is reduced and clears its interval', () => {
    vi.useFakeTimers()
    const { container, rerender, unmount } = render(
      <ReducedMotionContext value={false}>
        <Cycle />
      </ReducedMotionContext>
    )
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(container.textContent).toBe('1')

    rerender(
      <ReducedMotionContext value={true}>
        <Cycle />
      </ReducedMotionContext>
    )
    expect(container.textContent).toBe('-1')
    expect(vi.getTimerCount()).toBe(0)

    rerender(
      <ReducedMotionContext value={false}>
        <Cycle />
      </ReducedMotionContext>
    )
    act(() => {
      vi.advanceTimersByTime(100)
    })
    expect(container.textContent).toBe('2')

    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
