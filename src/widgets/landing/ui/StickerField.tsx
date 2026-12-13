'use client'

import { useEffect, useRef } from 'react'
import { useLandingReducedMotion } from '../model/useLandingReducedMotion'

const CELL = 26
const BASE = 2
const GROW = 9
const RIPPLE_SPEED = 0.55
const RIPPLE_BAND = 70
const RIPPLE_LIFE = 2600
const AUTO_RIPPLE_MS = 5200

type Ripple = { x: number; y: number; start: number }

export default function StickerField() {
  const reduce = useLandingReducedMotion()
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    if (!canvas || !host || !ctx) return

    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let lastAuto = 0
    const ripples: Ripple[] = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = host.clientWidth
      height = host.clientHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (reduce) draw(performance.now())
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height)

      for (let i = ripples.length - 1; i >= 0; i--) {
        if (now - ripples[i].start > RIPPLE_LIFE) ripples.splice(i, 1)
      }

      const cols = Math.ceil(width / CELL) + 1
      const rows = Math.ceil(height / CELL) + 1
      const offsetX = (width - (cols - 1) * CELL) / 2
      const offsetY = (height - (rows - 1) * CELL) / 2

      const quiet = new Path2D()

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = offsetX + col * CELL
          const y = offsetY + row * CELL

          let influence = 0

          for (const ripple of ripples) {
            const age = now - ripple.start
            const radius = age * RIPPLE_SPEED
            const dist = Math.hypot(x - ripple.x, y - ripple.y)
            const band = 1 - Math.abs(dist - radius) / RIPPLE_BAND
            if (band > 0) influence += band * band * (1 - age / RIPPLE_LIFE) * 0.9
          }

          if (influence > 1) influence = 1
          if (influence < 0.04) {
            quiet.rect(x - BASE / 2, y - BASE / 2, BASE, BASE)
            continue
          }
          const size = BASE + GROW * influence
          const alpha = 0.1 + 0.75 * influence
          const angle = (Math.PI / 4) * influence

          ctx.save()
          ctx.translate(x, y)
          ctx.rotate(angle)
          ctx.fillStyle = `oklch(${(0.92 + 0.07 * influence).toFixed(2)} ${(0.1 * (1 - influence) + 0.02).toFixed(2)} ${Math.round(220 - 20 * influence)} / ${alpha.toFixed(2)})`
          const radius = Math.min(size * 0.22, 2)
          ctx.beginPath()
          ctx.roundRect(-size / 2, -size / 2, size, size, radius)
          ctx.fill()
          ctx.restore()
        }
      }

      ctx.fillStyle = 'oklch(1 0 0 / 0.1)'
      ctx.fill(quiet)
    }

    const loop = (now: number) => {
      if (now - lastAuto > AUTO_RIPPLE_MS) {
        lastAuto = now
        ripples.push({ x: width * (0.2 + Math.random() * 0.6), y: height * (0.25 + Math.random() * 0.6), start: now })
      }
      draw(now)
      frame = visible ? requestAnimationFrame(loop) : 0
    }

    const start = () => {
      if (!frame && visible && !reduce) frame = requestAnimationFrame(loop)
    }

    const onDown = (event: PointerEvent) => {
      if (reduce) return
      const rect = host.getBoundingClientRect()
      ripples.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, start: performance.now() })
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden
      start()
    })
    const onVisibility = () => {
      visible = !document.hidden
      start()
    }
    const resizeObserver = new ResizeObserver(resize)

    resize()
    resizeObserver.observe(host)
    observer.observe(canvas)
    document.addEventListener('visibilitychange', onVisibility)
    host.addEventListener('pointerdown', onDown)

    const now = performance.now()
    lastAuto = now
    ripples.push({ x: width / 2, y: height, start: now + 500 })
    start()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      host.removeEventListener('pointerdown', onDown)
    }
  }, [reduce])

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[-1] [mask-image:radial-gradient(ellipse_85%_75%_at_50%_55%,black_30%,transparent_100%)]"
    />
  )
}
