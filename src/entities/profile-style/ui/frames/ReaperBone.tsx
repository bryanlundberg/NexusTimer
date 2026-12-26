import { rounded } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import type { Point } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'

const boneOutline = (length: number, width: number, pointed: boolean) => {
  const at = (x: number, y: number) => `${rounded(x)} ${rounded(y)}`
  const [shaft, knob, bulge] = [width * 0.56, width * 1.3, width * 0.95]
  const head = `M${at(width, -shaft)}C${at(0, -knob)} ${at(-bulge, -bulge)} ${at(-width * 0.45, 0)}C${at(-bulge, bulge)} ${at(0, knob)} ${at(width, shaft)}`
  if (pointed) {
    return `${head}C${at(length * 0.6, shaft * 1.1)} ${at(length * 0.9, shaft * 0.6)} ${at(length, 0)}C${at(length * 0.9, -shaft * 0.9)} ${at(length * 0.6, -shaft * 1.1)} ${at(width, -shaft)}Z`
  }
  return `${head}L${at(length - width, shaft)}C${at(length, knob)} ${at(length + bulge, bulge)} ${at(length + width * 0.45, 0)}C${at(length + bulge, -bulge)} ${at(length, -knob)} ${at(length - width, -shaft)}Z`
}

interface ReaperBoneProps {
  from: Point
  to: Point
  width: number
  pointed?: boolean
}

export function ReaperBone({ from, to, width, pointed = false }: ReaperBoneProps) {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const length = Math.hypot(dx, dy)
  const degrees = (Math.atan2(dy, dx) * 180) / Math.PI
  const shaft = width * 0.56
  const shadeStart = `${rounded(width * 0.3)} ${rounded(shaft * 0.75)}`
  const shadeEnd = `${rounded(length - width * (pointed ? 1 : 0.3))} ${rounded(shaft * (pointed ? 0.35 : 0.75))}`

  return (
    <g transform={`translate(${rounded(from[0])} ${rounded(from[1])}) rotate(${rounded(degrees)})`}>
      <path
        d={boneOutline(length, width, pointed)}
        fill={lighten('--st-b', 86)}
        stroke={INK}
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d={`M${shadeStart}L${shadeEnd}`}
        stroke={deepen('--st-c', 15)}
        strokeWidth={rounded(width * 0.42)}
        strokeLinecap="round"
        opacity=".5"
      />
    </g>
  )
}
