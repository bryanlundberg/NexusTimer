import type { CSSProperties } from 'react'
import { cn } from '@/shared/lib/utils'
import { MEDAL_SHAPES, segmentDashes } from '../lib/medal-geometry'
import { enamelFill, metalFill, UV_TRACK, uvFill } from '../lib/medal-shades'
import { achievementKind } from '../model/achievement-kind'
import { medalMaterial } from '../model/medal-material'
import type { AchievementType } from '../model/types'
import { AchievementGlyph } from './AchievementGlyph'
import styles from './medal.module.css'

interface AchievementMedalProps {
  id: string
  type: AchievementType
  level: number
  maxLevel: number
  progress?: number
  color?: string
  label?: string
  preview?: boolean
  showcase?: boolean
  className?: string
}

export function AchievementMedal({
  id,
  type,
  level,
  maxLevel,
  progress = 0,
  color,
  label,
  preview = false,
  showcase = false,
  className
}: AchievementMedalProps) {
  const kind = achievementKind({ id, type })
  const material = medalMaterial(preview ? maxLevel : level, maxLevel)
  const shape = MEDAL_SHAPES[kind]
  const fill = material === 'uv' ? uvFill : metalFill
  const single = maxLevel <= 1
  const reached = Math.min(maxLevel, level + (level < maxLevel ? progress : 0))
  const segments = single
    ? { d: shape.ring, pathLength: 1 }
    : { d: shape.track, pathLength: maxLevel, strokeDashoffset: -0.07 }
  const singleDash = level > 0 ? undefined : `${progress} 1`

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        styles.medal,
        styles[kind],
        styles[material ?? 'locked'],
        preview && level < maxLevel && styles.preview,
        showcase && styles.showcase,
        className ?? 'w-14'
      )}
      style={{ '--medal-color': color } as CSSProperties}
    >
      <span className={styles.body}>
        <svg viewBox="0 0 96 96" className={styles.art}>
          <path {...segments} strokeDasharray={single ? undefined : '0.86 0.14'} className={styles.track} />
          {reached > 0 && material !== 'uv' && (
            <path
              {...segments}
              strokeDasharray={single ? singleDash : segmentDashes(reached)}
              className={styles.filled}
            />
          )}
          {material === 'uv' &&
            Array.from({ length: maxLevel }, (_, index) => (
              <path
                key={index}
                {...segments}
                strokeDasharray="0.86 1000"
                strokeDashoffset={-0.07 - index}
                stroke={UV_TRACK[index % UV_TRACK.length]}
                className={styles.segment}
              />
            ))}
          <path d={shape.face} className={styles.face} />
          {material && (
            <>
              {shape.pattern.map((facet, index) => (
                <path key={index} d={facet.d} {...enamelFill(facet)} />
              ))}
              {shape.outerBevel.map((facet, index) => (
                <path key={index} d={facet.d} fill={fill(facet, index, shape.outerBevel.length)} />
              ))}
              {shape.innerBevel.map((facet, index) => (
                <path key={index} d={facet.d} fill={fill(facet, index + 2, shape.innerBevel.length)} />
              ))}
            </>
          )}
          <path d={shape.body} className={styles.edge} />
        </svg>
        <AchievementGlyph id={id} className={styles.glyph} />
        {material && <span className={styles.gleam} style={{ clipPath: shape.clipPath }} />}
      </span>
    </span>
  )
}
