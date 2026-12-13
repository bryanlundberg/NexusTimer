import { useEffect, useRef } from 'react'

// Approximate local solar time without geolocation or changing the selected theme.
export function skyMix(now: Date) {
  const hour = now.getHours() + now.getMinutes() / 60
  const daylight = (1 - Math.cos((hour * Math.PI) / 12)) / 2
  const twilight = Math.max(0, 1 - Math.abs(Math.abs(hour - 12) - 6) / 2)
  return { daylight, twilight }
}

export function useSky() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return

    const update = () => {
      const { daylight, twilight } = skyMix(new Date())
      root.style.setProperty('--lp-daylight', `${daylight * 100}%`)
      root.style.setProperty('--lp-twilight', `${twilight * 100}%`)
    }

    update()
    const timer = window.setInterval(update, 60_000)
    return () => window.clearInterval(timer)
  }, [])

  return ref
}
