import type { CSSProperties } from 'react'
import { polar, polygon } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import styles from './DecoFrame.module.css'

const HALF_ANGLE = 8.4

interface DecoPanelProps {
  degrees: number
  reach: number
  metal: string
  enamel: string
}

export function DecoPanel({ degrees, reach, metal, enamel }: DecoPanelProps) {
  const shell = (inset: number) =>
    polygon([
      polar(44, degrees - HALF_ANGLE + inset),
      polar(reach - 5 - inset, degrees - HALF_ANGLE + inset * 0.9),
      polar(reach - inset * 1.6, degrees),
      polar(reach - 5 - inset, degrees + HALF_ANGLE - inset * 0.9),
      polar(44, degrees + HALF_ANGLE - inset)
    ])
  const point = polar(reach - 8, degrees)

  return (
    <g className={styles.fan} style={{ '--fan-from': `${-degrees}deg` } as CSSProperties}>
      <path d={shell(0)} fill={metal} stroke={deepen('--st-c', 78)} strokeWidth=".5" />
      <path d={shell(1.1)} fill={enamel} />
      <path d={polygon([polar(46, degrees - 2.6), point, polar(46, degrees + 2.6)])} fill={lighten('--st-b', 55)} />
      <path d={polygon([polar(46, degrees), point, polar(46, degrees + 2.6)])} fill={deepen('--st-b', 25)} />
    </g>
  )
}
