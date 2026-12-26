import type { CSSProperties } from 'react'
import { cn } from '@/shared/lib/utils'
import { MEDAL_SHAPES } from '../lib/medal-geometry'
import { enamelFill, metalFill, uvFill } from '../lib/medal-shades'
import type { MedalTallyKey } from '../model/medal-cabinet'
import styles from './medal.module.css'

const CUBE_HUES = [0, 2, 1.5]

interface MedalTokenProps {
  variant: MedalTallyKey
  className?: string
}

export function MedalToken({ variant, className }: MedalTokenProps) {
  const special = variant === 'special'
  const shape = MEDAL_SHAPES[special ? 'special' : 'speed']
  const fill = variant === 'uv' ? uvFill : metalFill

  return (
    <svg
      viewBox="6 6 84 84"
      aria-hidden
      className={cn(special && styles.special, styles[special ? 'gold' : variant], className)}
      style={special ? ({ '--medal-color': '#ff5fae' } as CSSProperties) : undefined}
    >
      <path d={shape.face} className={styles.face} />
      {shape.pattern.map((facet, index) => (
        <path
          key={index}
          d={facet.d}
          {...(special
            ? enamelFill(facet)
            : { fill: fill({ ...facet, light: facet.light * 0.5 }, CUBE_HUES[index], 6) })}
        />
      ))}
      {shape.outerBevel.map((facet, index) => (
        <path key={index} d={facet.d} fill={fill(facet, index, shape.outerBevel.length)} />
      ))}
      {shape.innerBevel.map((facet, index) => (
        <path key={index} d={facet.d} fill={fill(facet, index + 2, shape.innerBevel.length)} />
      ))}
      <path d={shape.body} className={styles.edge} />
    </svg>
  )
}
