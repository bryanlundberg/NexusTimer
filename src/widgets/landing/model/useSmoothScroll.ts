'use client'

import { useCallback, useEffect, useRef } from 'react'
import type { RefObject } from 'react'

const LERP = 0.075
const WHEEL_MULTIPLIER = 0.95
const LINE_HEIGHT = 16
const SETTLE_DISTANCE = 0.5

const wheelDelta = (event: WheelEvent, pageHeight: number) => {
  if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) return event.deltaY * LINE_HEIGHT
  if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) return event.deltaY * pageHeight
  return event.deltaY
}

const nestedCanScroll = (target: EventTarget | null, wrapper: HTMLElement, deltaY: number) => {
  let node = target instanceof Element ? target : null
  while (node && node !== wrapper) {
    if (node.scrollHeight > node.clientHeight) {
      const { overflowY } = getComputedStyle(node)
      if (overflowY === 'auto' || overflowY === 'scroll') {
        const atTop = node.scrollTop <= 0
        const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1
        if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true
      }
    }
    node = node.parentElement
  }
  return false
}

export function useSmoothScroll(wrapperRef: RefObject<HTMLElement | null>, reduce: boolean) {
  const cancelInertia = useRef<(() => void) | null>(null)
  const scrollToTop = useCallback(() => {
    cancelInertia.current?.()
    wrapperRef.current?.scrollTo({ top: 0, behavior: 'instant' })
  }, [wrapperRef])

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper || reduce) return

    let position = wrapper.scrollTop
    let target = position
    let frame = 0

    const step = () => {
      // An external scroll (e.g. the brand link) takes precedence over wheel inertia.
      if (Math.abs(wrapper.scrollTop - position) > 1) {
        frame = 0
        return
      }

      position += (target - position) * LERP
      if (Math.abs(target - position) < SETTLE_DISTANCE) {
        position = target
        frame = 0
      } else {
        frame = requestAnimationFrame(step)
      }
      wrapper.scrollTop = position
    }

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (nestedCanScroll(event.target, wrapper, event.deltaY)) return
      event.preventDefault()

      if (!frame) position = target = wrapper.scrollTop
      const maxScroll = wrapper.scrollHeight - wrapper.clientHeight
      target = Math.min(maxScroll, Math.max(0, target + wheelDelta(event, wrapper.clientHeight) * WHEEL_MULTIPLIER))
      if (!frame) frame = requestAnimationFrame(step)
    }

    cancelInertia.current = () => {
      cancelAnimationFrame(frame)
      frame = 0
      position = target = 0
    }
    wrapper.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      cancelAnimationFrame(frame)
      cancelInertia.current = null
      wrapper.removeEventListener('wheel', onWheel)
    }
  }, [wrapperRef, reduce])

  return scrollToTop
}
