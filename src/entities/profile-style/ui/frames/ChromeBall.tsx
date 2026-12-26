import { rounded } from '../../lib/contour'
import { chromeAxis } from '../../lib/contourChrome'
import { range } from '../../lib/geometry'

interface ChromeBallProps {
  id: string
  palette: string
  x: number
  y: number
  radius: number
}

export function ChromeBall({ id, palette, x, y, radius }: ChromeBallProps) {
  const steps = radius > 4 ? 13 : 7
  const shineX = rounded(x - radius * 0.34)
  const shineY = rounded(y - radius * 0.46)

  return (
    <>
      {range(steps).map((step) => {
        const slope = Math.cos((step / steps) * (Math.PI / 2) + 0.08)
        return (
          <g key={step}>
            <linearGradient
              id={`${id}${step}`}
              href={`#${palette}`}
              gradientUnits="userSpaceOnUse"
              {...chromeAxis(slope, radius * slope, x, y)}
            />
            <circle cx={x} cy={y} r={rounded(radius * slope)} fill={`url(#${id}${step})`} />
          </g>
        )
      })}
      <ellipse
        cx={shineX}
        cy={shineY}
        rx={rounded(radius * 0.24)}
        ry={rounded(radius * 0.14)}
        transform={`rotate(-32 ${shineX} ${shineY})`}
        fill="white"
      />
    </>
  )
}
