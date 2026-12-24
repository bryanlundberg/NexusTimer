import { cn } from '@/shared/lib/utils'
import { EMBLEM_SHAPES, type FacetTone } from '../lib/emblem-shapes'
import { ACCENT_VARS, darken, lighten, type AccentVar } from '../lib/shades'
import type { StyleEmblem } from '../model/types'
import styles from './emblem.module.css'

const TONES: Record<FacetTone, (accent: AccentVar) => string> = {
  lit: (accent) => lighten(accent, 38),
  flat: (accent) => `var(${accent})`,
  dim: (accent) => darken(accent, 30)
}

interface EmblemGemProps {
  shape: Exclude<StyleEmblem, 'none'>
  level: number
  className?: string
}

export function EmblemGem({ shape, level, className }: EmblemGemProps) {
  const { center, body, facets, core } = EMBLEM_SHAPES[shape]
  const ringed = level >= 5
  const prismatic = level >= 6
  const [cx, cy] = center

  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('shrink-0 overflow-visible', className)}>
      {ringed && (
        <path
          d={body}
          fill="none"
          stroke={prismatic ? 'var(--st-ink)' : 'var(--st-a)'}
          strokeWidth="1.7"
          strokeLinejoin="miter"
        />
      )}
      <g transform={ringed ? `translate(${cx} ${cy}) scale(0.76) translate(${-cx} ${-cy})` : undefined}>
        <path d={body} fill="var(--st-body-lo)" stroke="var(--st-body-lo)" strokeWidth="1.8" strokeLinejoin="round" />
        {facets.map(({ d, stage, tone }, index) => {
          const lit = level >= stage
          const accent = prismatic ? ACCENT_VARS[index % 4] : level >= 4 && stage === 3 ? '--st-b' : '--st-a'
          return (
            <path
              key={d}
              d={d}
              fill={lit ? TONES[tone](accent) : 'var(--st-body-hi)'}
              stroke="var(--st-body-lo)"
              strokeWidth="0.9"
              strokeLinejoin="round"
              opacity={lit ? 1 : 0.7}
              className={lit ? styles.facet : undefined}
              style={lit ? { animationDelay: `${stage * 90}ms` } : undefined}
            />
          )
        })}
        {level >= 4 && <path d={core} fill="white" opacity="0.92" />}
      </g>
    </svg>
  )
}
