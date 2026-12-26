import type { Point } from '../../lib/geometry'

interface LinearFadeProps {
  id: string
  from: Point
  to: Point
  stops: readonly (readonly [offset: number, color: string])[]
}

export function LinearFade({ id, from, to, stops }: LinearFadeProps) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}>
      {stops.map(([offset, color]) => (
        <stop key={offset} offset={offset} stopColor={color} />
      ))}
    </linearGradient>
  )
}
