import { useId } from 'react'
import { INK } from '../../lib/contourInk'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import { JesterBell } from './JesterBell'
import styles from './JesterFrame.module.css'
import { LinearFade } from './LinearFade'

const OUTLINE = 'M58 20C48 -4 24 -14 8 -4C-5 4 -12 22 -9 42C-3 33 6 30 12 36C15 40 16.6 43 17 47L40 50Z'
const DOTS = [
  [30, 0, 3],
  [17, 5, 2.8],
  [6, 14, 2.6],
  [-1, 26, 2.2],
  [42, 6, 2.8]
]

export function JesterLobe({ tone }: { tone: AccentVar }) {
  const id = useId()

  return (
    <g className={styles.lobe} strokeLinejoin="round">
      <LinearFade
        id={`${id}cloth`}
        from={[20, -10]}
        to={[24, 44]}
        stops={[
          [0, lighten(tone, 26)],
          [0.45, `var(${tone})`],
          [1, deepen(tone, 45)]
        ]}
      />
      <clipPath id={`${id}clip`}>
        <path d={OUTLINE} />
      </clipPath>
      <path d={OUTLINE} fill={`url(#${id}cloth)`} />
      <g clipPath={`url(#${id}clip)`}>
        <path d="M58 24C46 6 28 4 18 12C10 18 10 28 14 38L20 56L60 40Z" fill={INK} opacity=".34" />
        {DOTS.map(([x, y, radius]) => (
          <circle key={x} cx={x} cy={y} r={radius} fill={lighten('--st-b', 40)} />
        ))}
      </g>
      <path d={OUTLINE} fill="none" stroke={INK} strokeWidth="1.3" />
      <JesterBell x={-9} y={41} />
    </g>
  )
}
