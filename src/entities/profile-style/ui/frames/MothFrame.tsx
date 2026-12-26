import { useId } from 'react'
import { linePath, rounded, smoothPath } from '../../lib/contour'
import { blend, INK } from '../../lib/contourInk'
import { range, type Point } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import { LinearFade } from './LinearFade'
import { MirroredPair } from './MirroredPair'
import { MothEye } from './MothEye'
import styles from './MothFrame.module.css'
import type { LayeredFrameProps } from './types'

const FORE_WING =
  'M46 30C38 10 16 -9 -13 -11C-15 -6 -12 -1 -13.6 4C-14.4 9 -10 12 -11 17C-11.6 22 -7 25 -7 30C-6.6 36 -1 38 1 43C4 50 14 58 26 62Z'
const HIND_WING =
  'M30 54C16 50 2 54 -6 62C-14 70 -13 80 -7 85C-3 88 -2 92 -3 98C-4 106 -10 110 -8 117C-4 121 3 117 5 109C7 101 10 98 16 98C24 98 34 96 44 90Z'
const FORE_BAND = 'M22 -6C20 4 12 6 14 14C15 20 10 24 14 30C17 36 14 42 20 56'

const antenna = (progress: number): Point => [54 - 26 * progress ** 1.3, 20 - 34 * progress + 5 * progress * progress]
const STALK = linePath([[54, 20], ...range(10).map((index) => antenna((index + 1) / 10))])
const COMB = range(13)
  .map((index) => {
    const root = linePath([antenna(0.18 + index * 0.066)])
    const length = 6.4 * Math.sin(Math.PI * (0.18 + index * 0.062)) + 1
    const outer = `l${rounded(-length * 0.95)} ${rounded(-length * 0.02)}`
    const inner = `l${rounded(length * 0.35)} ${rounded(-length * 0.9)}`
    return root + outer + root + inner
  })
  .join('')

const FLUFF = smoothPath(
  range(36).map((index): Point => {
    const angle = (index * Math.PI) / 18
    const reach = index % 2 ? 1.1 : 0.94
    return [60 + 15.5 * reach * Math.sin(angle) * (1 - 0.32 * Math.cos(angle)), 18.4 - 8.6 * reach * Math.cos(angle)]
  })
)

export function MothFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <circle cx="60" cy="60" r="43.4" fill="none" stroke={INK} strokeWidth="4.2" />
        <circle cx="60" cy="60" r="43.4" fill="none" stroke={lighten('--st-b', 40)} strokeWidth="2.2" />
        <MirroredPair>
          <g className={styles.feeler} fill="none" strokeLinecap="round">
            <path d={COMB + STALK} stroke={INK} strokeWidth="2.6" />
            <path d={COMB} stroke={lighten('--st-b', 35)} strokeWidth="1.15" />
            <path d={STALK} stroke={lighten('--st-b', 70)} strokeWidth="1.5" />
          </g>
        </MirroredPair>
        <path d={FLUFF} fill={lighten('--st-b', 80)} stroke={INK} strokeWidth="1" strokeLinejoin="round" />
        <path
          d="M48 21l1.4 1.6M53 23l.8 1.6M60 23.6V25.4M67 23l-.8 1.6M72 21l-1.4 1.6M57 11.6l1 1.6M63 11.6l-1 1.6"
          stroke={blend('--st-b', '--st-c', 50)}
          strokeWidth=".9"
          strokeLinecap="round"
        />
        <MirroredPair>
          <circle cx="53.4" cy="16.6" r="3.5" fill={INK} />
          <circle cx="52.4" cy="15.4" r="1.2" fill="white" />
          <circle cx="54.8" cy="18" r=".6" fill="white" />
        </MirroredPair>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <LinearFade
        id={`${id}fore`}
        from={[36, 44]}
        to={[-10, -6]}
        stops={[
          [0, deepen('--st-c', 30)],
          [0.42, 'var(--st-a)'],
          [1, lighten('--st-a', 42)]
        ]}
      />
      <LinearFade
        id={`${id}hind`}
        from={[34, 66]}
        to={[-10, 104]}
        stops={[
          [0, deepen('--st-c', 40)],
          [0.45, 'var(--st-c)'],
          [1, lighten('--st-b', 30)]
        ]}
      />
      <clipPath id={`${id}foreClip`}>
        <path d={FORE_WING} />
      </clipPath>
      <clipPath id={`${id}hindClip`}>
        <path d={HIND_WING} />
      </clipPath>
      <MirroredPair>
        <g strokeLinejoin="round">
          <g className={styles.hind}>
            <path d={HIND_WING} fill={`url(#${id}hind)`} />
            <g clipPath={`url(#${id}hindClip)`} fill="none">
              <path d={HIND_WING} stroke={lighten('--st-b', 55)} strokeWidth="6.4" />
              <path d={HIND_WING} stroke={deepen('--st-c', 50)} strokeWidth="3.6" />
              <path
                d="M34 62L-14 64M34 66L-10 86M34 70C16 80 4 92 -3 116M34 74C22 84 14 94 12 102"
                stroke={INK}
                strokeWidth=".7"
                opacity=".5"
              />
            </g>
            <MothEye x={3} y={74} size={1.02} turn={-20} />
            <path d={HIND_WING} fill="none" stroke={INK} strokeWidth="1.3" />
          </g>
          <g className={styles.fore}>
            <path d={FORE_WING} fill={`url(#${id}fore)`} />
            <g clipPath={`url(#${id}foreClip)`} fill="none">
              <path
                d="M44 28L-14 -4M42 32L-14 10M38 38L-10 24M34 46L-4 38M30 54L6 50"
                stroke={INK}
                strokeWidth=".7"
                opacity=".5"
              />
              <path d={FORE_BAND} stroke={INK} strokeWidth="3" />
              <path d={FORE_BAND} stroke={lighten('--st-b', 60)} strokeWidth="1.5" />
              <path d={FORE_WING} stroke={lighten('--st-b', 50)} strokeWidth="7.4" />
              <path d={FORE_WING} stroke={deepen('--st-c', 50)} strokeWidth="4.4" />
            </g>
            <path
              d="M42 24C32 8 14 -4 -8 -8"
              fill="none"
              stroke="var(--st-d)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <MothEye x={3} y={11} size={1.05} turn={36} />
            <path d={FORE_WING} fill="none" stroke={INK} strokeWidth="1.3" />
          </g>
        </g>
      </MirroredPair>
    </FrameCanvas>
  )
}
