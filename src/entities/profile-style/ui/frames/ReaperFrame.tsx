import { useId } from 'react'
import { rounded } from '../../lib/contour'
import { INK } from '../../lib/contourInk'
import { polar } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import { LinearFade } from './LinearFade'
import { MirroredPair } from './MirroredPair'
import { ReaperBone } from './ReaperBone'
import styles from './ReaperFrame.module.css'
import type { LayeredFrameProps } from './types'

const FINGERS = [
  { base: 284, tip: 296 },
  { base: 265, tip: 274 },
  { base: 246, tip: 252 },
  { base: 228, tip: 231 }
]
const HOOD =
  'M83 -14C80 -8 84 -3 91 2C106 12 114 26 116 42C119 58 113 74 119 90C122 99 126 106 131 114L122 113L119 120L110 114L102 121L92 114L82 120L73 113L60 118L47 113L38 120L28 114L18 121L10 114L1 120L-2 113L-11 114C-6 106 -2 99 1 90C7 74 1 58 4 42C8 16 32 -3 56 -9C66 -11 75 -11 83 -14Z'
const FOLDS =
  'M80 -11C60 -4 30 4 14 40C30 18 52 6 76 0C78 -4 79 -8 80 -11ZM84 2C98 14 108 32 110 58C106 38 96 20 80 9ZM112 40C116 56 109 74 114 92L124 112H104C110 96 104 80 107 62ZM8 60C12 76 8 92 -2 110L6 112C16 98 16 78 12 64ZM30 106C28 109 26 111 22 114L34 116L40 109ZM90 106C92 109 94 111 98 114L86 116L80 109Z'
const CUFF = 'M-11 94.4C-1 91 16 98 20.6 111'

export function ReaperFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'back') {
    return (
      <FrameCanvas>
        <LinearFade
          id={`${id}hood`}
          from={[20, -8]}
          to={[96, 120]}
          stops={[
            [0, lighten('--st-a', 16)],
            [0.4, 'var(--st-a)'],
            [1, deepen('--st-c', 40)]
          ]}
        />
        <clipPath id={`${id}clip`}>
          <path d={HOOD} />
        </clipPath>
        <g className={styles.cloak} strokeLinejoin="round">
          <path d={HOOD} fill={`url(#${id}hood)`} />
          <g clipPath={`url(#${id}clip)`}>
            <path d={FOLDS} fill={INK} opacity=".42" />
            <path
              d="M54 -5C34 0 12 16 7 42C4 60 10 72 4 90"
              fill="none"
              stroke="white"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity=".5"
            />
          </g>
          <path d={HOOD} fill="none" stroke={INK} strokeWidth="1.4" />
        </g>
        <path d="M60 9C86 9 108 32 108 60C108 88 88 108 60 108C32 108 12 88 12 60C12 32 34 9 60 9Z" fill={INK} />
        <circle cx="60" cy="60" r="46.6" fill="var(--st-b)" />
        <circle cx="60" cy="60" r="44.6" fill={INK} />
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <LinearFade
        id={`${id}sleeve`}
        from={[14, 90]}
        to={[-8, 122]}
        stops={[
          [0, 'var(--st-c)'],
          [1, deepen('--st-c', 55)]
        ]}
      />
      <MirroredPair>
        {FINGERS.map(({ base }, index) => (
          <ReaperBone key={base} from={[2 + index * 3.4, 100 + index * 2.4]} to={polar(57, base)} width={3.2} />
        ))}
        {FINGERS.map(({ base, tip }, index) => (
          <g
            key={base}
            className={styles.tap}
            style={{
              transformOrigin: polar(57, base)
                .map((value) => `${rounded(value)}px`)
                .join(' '),
              animationDelay: `${index * 90}ms`
            }}
          >
            <ReaperBone from={polar(43.6, tip - 1)} to={polar(34, tip)} width={2.7} pointed />
            <ReaperBone from={polar(52, tip - 4)} to={polar(44.4, tip - 1)} width={3} />
            <ReaperBone from={polar(58, base + 1)} to={polar(53, tip - 5)} width={3.4} />
          </g>
        ))}
        <g strokeLinejoin="round" stroke={INK}>
          <path
            d="M-13 92C-5 89 5 91 12 97C18 102 22 108 23 115L17 113L14 120L8 116L2 122L-4 116L-10 121L-14 112Z"
            fill={`url(#${id}sleeve)`}
            strokeWidth="1.3"
          />
          <path d={CUFF} fill="none" strokeWidth="5" />
          <path d={CUFF} fill="none" stroke="var(--st-b)" strokeWidth="3" />
          <path d="M-5 100L-7 112M3 102L3 114M10 107L11 114" fill="none" strokeWidth=".9" />
        </g>
      </MirroredPair>
      <g className={styles.clasp} stroke={INK} strokeLinejoin="round">
        <path
          d="M60 98.6C67 98.6 70 103 69 108C68.6 110.4 67 111.4 65.4 112V116.4H54.6V112C53 111.4 51.4 110.4 51 108C50 103 53 98.6 60 98.6Z"
          fill={lighten('--st-b', 86)}
          strokeWidth="1.1"
        />
        <path d="M57.8 113.4V116M60 113.4V116M62.2 113.4V116" strokeWidth=".8" />
        <ellipse cx="56.4" cy="107" rx="2.2" ry="2.5" fill={INK} />
        <ellipse cx="63.6" cy="107" rx="2.2" ry="2.5" fill={INK} />
        <circle cx="56.6" cy="107.2" r=".9" fill="var(--st-d)" stroke="none" />
        <circle cx="63.4" cy="107.2" r=".9" fill="var(--st-d)" stroke="none" />
        <path d="M60 109.6l-1 2h2Z" fill={INK} strokeWidth=".3" />
      </g>
    </FrameCanvas>
  )
}
