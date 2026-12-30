import { act, renderHook } from '@testing-library/react'
import { useSmoothScroll } from '@/widgets/landing/model/useSmoothScroll'

function setup(reduce = false) {
  const scroller = document.createElement('div')
  Object.defineProperties(scroller, { scrollHeight: { value: 2000 }, clientHeight: { value: 500 } })
  scroller.scrollTo = vi.fn((options: ScrollToOptions) => {
    scroller.scrollTop = options.top ?? 0
  }) as typeof scroller.scrollTo
  const frames = new Map<number, FrameRequestCallback>()
  let next = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++next, callback)
    return next
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  const { result } = renderHook(() => useSmoothScroll({ current: scroller }, reduce))
  const wheel = () => act(() => scroller.dispatchEvent(new WheelEvent('wheel', { deltaY: 100, cancelable: true })))
  const tick = () =>
    act(() => {
      const pending = [...frames.values()]
      frames.clear()
      pending.forEach((callback) => callback(0))
    })
  return { scroller, frames, wheel, tick, result }
}

afterEach(() => vi.unstubAllGlobals())

it('cancels queued wheel inertia even when the scroller is already at the top', () => {
  const { scroller, frames, wheel, tick, result } = setup()
  wheel()
  expect(frames.size).toBe(1)
  act(() => result.current())
  tick()
  expect(scroller.scrollTop).toBe(0)
  expect(frames.size).toBe(0)
  wheel()
  tick()
  expect(scroller.scrollTop).toBeGreaterThan(0)
  act(() => result.current())
  tick()
  expect(scroller.scrollTop).toBe(0)
  expect(frames.size).toBe(0)
})

it('returns to the top with reduced motion and no animation', () => {
  const { scroller, frames, result } = setup(true)
  scroller.scrollTop = 300
  act(() => result.current())
  expect(scroller.scrollTop).toBe(0)
  expect(frames.size).toBe(0)
})
