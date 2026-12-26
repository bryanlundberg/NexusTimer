import { useId, type CSSProperties } from 'react'
import { foxTail } from '../../lib/contourFoxTail'
import { blend, INK } from '../../lib/contourInk'
import { arc } from '../../lib/geometry'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './KitsuneFrame.module.css'
import { LinearFade } from './LinearFade'
import { MirroredPair } from './MirroredPair'
import type { LayeredFrameProps } from './types'

const TAILS = [
  ...[106, 80, 54, 28].flatMap((degrees) => [foxTail(degrees, 44, 11.5), foxTail(-degrees, -44, 11.5)]),
  foxTail(0, 16, 11)
]
const COLLAR = arc(43.4, 128, 232)

export function KitsuneFrame({ layer }: LayeredFrameProps) {
  const id = useId()

  if (layer === 'front') {
    return (
      <FrameCanvas>
        <path d={COLLAR} fill="none" stroke={INK} strokeWidth="5.4" strokeLinecap="round" />
        <path d={COLLAR} fill="none" stroke="var(--st-d)" strokeWidth="3.6" strokeLinecap="round" />
        <path d={COLLAR} fill="none" stroke={lighten('--st-d', 60)} strokeWidth="3.4" strokeDasharray="1.4 4.2" />
        <g className={styles.bell} stroke={INK} strokeWidth=".9" strokeLinejoin="round">
          <MirroredPair>
            <path d="M59 103C50 96 44 98 43.4 103C44 108.6 51 109 59 103Z" fill="var(--st-d)" />
            <path d="M57 103C52 101 48 101 46 103" fill="none" strokeWidth=".7" />
          </MirroredPair>
          <circle cx="60" cy="108" r="6.6" fill={`url(#${id}bell)`} />
          <path d="M53.8 107.2H66.2M53.6 109H66.4" strokeWidth=".7" />
          <path d="M60 111V114.4" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="60" cy="111" r="1.2" fill={INK} stroke="none" />
          <path
            d="M56 105.4Q57.4 103.4 59.6 103.2"
            fill="none"
            stroke="white"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>
        <radialGradient id={`${id}bell`} cx=".35" cy=".3">
          <stop stopColor={lighten('--st-b', 70)} />
          <stop offset="1" stopColor="var(--st-b)" />
        </radialGradient>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <radialGradient id={`${id}tail`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="74">
        <stop offset=".56" stopColor={deepen('--st-c', 45)} />
        <stop offset=".74" stopColor="var(--st-a)" />
        <stop offset="1" stopColor={lighten('--st-a', 20)} />
      </radialGradient>
      <radialGradient id={`${id}tip`} gradientUnits="userSpaceOnUse" cx="60" cy="60" r="76">
        <stop offset=".7" stopColor={lighten('--st-b', 55)} />
        <stop offset="1" stopColor={lighten('--st-b', 92)} />
      </radialGradient>
      <LinearFade
        id={`${id}ear`}
        from={[24, -10]}
        to={[36, 30]}
        stops={[
          [0, deepen('--st-c', 62)],
          [0.32, deepen('--st-c', 40)],
          [0.42, 'var(--st-a)'],
          [1, blend('--st-a', '--st-c', 40)]
        ]}
      />
      {TAILS.map(({ degrees, outline, tip, shade, shine }, index) => (
        <g
          key={degrees}
          className={styles.fan}
          style={{ '--fan-from': `${-degrees * 0.75}deg`, animationDelay: `${(8 - index) * 30}ms` } as CSSProperties}
        >
          <clipPath id={`${id}${index}`}>
            <path d={outline} />
          </clipPath>
          <path d={outline} fill={`url(#${id}tail)`} />
          <g clipPath={`url(#${id}${index})`}>
            <path
              d={tip}
              fill={`url(#${id}tip)`}
              stroke={deepen('--st-c', 45)}
              strokeWidth=".8"
              strokeLinejoin="round"
            />
            <path d={shade} fill={INK} opacity=".25" />
          </g>
          <path d={shine} fill="none" stroke="white" strokeWidth="1.3" strokeLinecap="round" opacity=".7" />
          <path d={outline} fill="none" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </g>
      ))}
      <MirroredPair>
        <g className={styles.ear} stroke={INK} strokeLinejoin="round">
          <path d="M17 38C13 20 15 2 21 -10C34 -4 46 8 51 22Z" fill={`url(#${id}ear)`} strokeWidth="1.3" />
          <path
            d="M22 34C19 22 20 10 23.4 .6C32 6 40 14 44 24Z"
            fill={blend('--st-d', '--st-b', 30)}
            strokeWidth=".8"
          />
          <path
            d="M22 36C22 28 24 22 27 17C27.6 21 28.6 23 30 24.6C31 21 33 18 35.6 16C35.6 20 37 22 39 23.6C41 22 43 21.6 46 22L30 40Z"
            fill={lighten('--st-b', 86)}
            strokeWidth=".7"
          />
          <path
            d="M18.4 12C19 5 20 0 21.8 -5.6"
            fill="none"
            stroke="white"
            strokeWidth="1"
            strokeLinecap="round"
            opacity=".55"
          />
        </g>
      </MirroredPair>
      <circle cx="60" cy="60" r="44.6" fill={INK} />
    </FrameCanvas>
  )
}
