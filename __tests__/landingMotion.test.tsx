import React from 'react'
import { act, render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, expect, it, vi } from 'vitest'
import { useCycle } from '@/widgets/landing/model/useCycle'
import { ReducedMotionContext, useMotionPreference } from '@/widgets/landing/model/useLandingMotion'

function Cycle() {
  return <span>{useCycle(3, 100, true)}</span>
}

function Landing() {
  const reduce = useMotionPreference()
  return (
    <ReducedMotionContext value={reduce}>
      <div>
        {reduce ? 'static' : 'animated'}
        <Cycle />
      </div>
    </ReducedMotionContext>
  )
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('hydrates from the server snapshot and pauses the cycle when the motion preference changes', () => {
  vi.useFakeTimers()
  const media = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', () => media)
  const container = document.createElement('div')
  container.innerHTML = renderToString(<Landing />)
  expect(container.textContent).toBe('animated-1')

  const onRecoverableError = vi.fn()
  const { unmount } = render(<Landing />, { container, hydrate: true, onRecoverableError })
  expect(onRecoverableError).not.toHaveBeenCalled()
  expect(container.textContent).toBe('static-1')
  expect(vi.getTimerCount()).toBe(0)

  function changePreference(matches: boolean) {
    act(() => {
      media.matches = matches
      media.dispatchEvent(new Event('change'))
    })
  }

  changePreference(false)
  act(() => {
    vi.advanceTimersByTime(200)
  })
  expect(container.textContent).toBe('animated1')
  changePreference(true)
  expect(container.textContent).toBe('static-1')
  expect(vi.getTimerCount()).toBe(0)
  changePreference(false)
  act(() => {
    vi.advanceTimersByTime(100)
  })
  expect(container.textContent).toBe('animated2')
  unmount()
  expect(vi.getTimerCount()).toBe(0)
})
