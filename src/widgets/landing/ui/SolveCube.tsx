'use client'

import { useContext, useEffect, useRef } from 'react'
import type { MotionValue } from 'motion/react'
import { transform, useInView } from 'motion/react'
import { CAMERA, SCRAMBLE, SOLUTION, ZOOM_IN, inverseOf, movesDone, span } from '../model/assembly'
import { LandingScrollContext } from '../model/landingScroll'

const longitudeAt = transform(CAMERA.at, CAMERA.longitude)
const latitudeAt = transform(CAMERA.at, CAMERA.latitude)
const ease = (t: number) => 1 - Math.pow(1 - t, 3)

export default function SolveCube({ progress }: { progress: MotionValue<number> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const container = useContext(LandingScrollContext)
  const near = useInView(canvasRef, { root: container, once: true, margin: '600px 0px' })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!near || !canvas) return
    const controller = new AbortController()
    let dispose = () => {}
    let unsubscribe = () => {}
    let observer: ResizeObserver | null = null

    import('../lib/mountSolveCube')
      .then(async ({ mountSolveCube }) => {
        const cube = await mountSolveCube(canvas, SCRAMBLE, controller.signal)
        if (!cube) return
        if (controller.signal.aborted) {
          cube.dispose()
          return
        }
        const { view } = cube
        let done = movesDone(progress.get())
        if (done) view.show(`${SCRAMBLE} ${SOLUTION.slice(0, done).join(' ')}`)

        const apply = (p: number) => {
          const camera = view.camera
          camera.longitude = longitudeAt(p)
          camera.latitude = latitudeAt(p)
          camera.distance =
            CAMERA.distance[0] + (CAMERA.distance[1] - CAMERA.distance[0]) * ease(span(p, ZOOM_IN[0], ZOOM_IN[1]))
          canvas.style.opacity = String(Math.min(1, span(p, 0, 0.12) * 1.2))

          const target = movesDone(p)
          if (target > done) view.play(SOLUTION.slice(done, target).join(' '))
          else if (target < done) view.play(inverseOf(SOLUTION.slice(target, done)))
          done = target
          view.invalidate()
        }

        apply(progress.get())
        unsubscribe = progress.on('change', apply)
        observer = new ResizeObserver(() => view.invalidate())
        observer.observe(canvas)
        dispose = cube.dispose
      })
      .catch(() => {})

    return () => {
      controller.abort()
      unsubscribe()
      observer?.disconnect()
      dispose()
    }
  }, [near, progress])

  return <canvas ref={canvasRef} aria-hidden className="block size-full opacity-0" />
}
