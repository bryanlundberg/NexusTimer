import { useId } from 'react'
import { flamePath } from '../../lib/contourDragon'
import { INK } from '../../lib/contourInk'
import { deepen, lighten } from '../../lib/shades'
import styles from './DragonFrame.module.css'
import { LinearFade } from './LinearFade'

const MANE =
  flamePath(-1, -3, 197, 21, 3) +
  flamePath(-2, 1, 180, 25, 3.4) +
  flamePath(-1, 5, 164, 21, 3) +
  flamePath(1, 8, 146, 15, 2.6)
const BEARD = flamePath(-3, 7, 118, 9, 2) + flamePath(2, 10, 108, 7, 1.7)
const WHISKER = 'M82 5C92 -1 88 -12 98 -11C105 -10 104 -2 99 -3'

export function DragonHead() {
  const id = useId()

  return (
    <g className={styles.rear}>
      <LinearFade
        id={`${id}mane`}
        from={[56, 0]}
        to={[22, 6]}
        stops={[
          [0, 'var(--st-c)'],
          [1, lighten('--st-c', 30)]
        ]}
      />
      <LinearFade
        id={`${id}skull`}
        from={[4, -10]}
        to={[6, 7]}
        stops={[
          [0, lighten('--st-a', 34)],
          [0.55, 'var(--st-a)'],
          [1, deepen('--st-a', 30)]
        ]}
      />
      <g transform="translate(53 5) rotate(13) scale(1.22)" stroke={INK} strokeWidth=".8" strokeLinejoin="round">
        <path d={MANE} fill={`url(#${id}mane)`} />
        <path
          d="M2 -8C-3 -13.6 -10 -15.4 -18.6 -14.4C-14.6 -13.2 -12.6 -12 -11.4 -10.4C-15 -10.6 -18 -9.4 -20 -7.2C-15 -8.2 -11 -7.8 -8 -6.6C-6 -5.8 -4 -4.4 -2 -2.4Z"
          fill={lighten('--st-b', 72)}
        />
        <path d="M-4 4C2 3 10 3 18 2L15 8L2 9Z" fill={deepen('--st-c', 62)} />
        <path d="M4 7C8 4.6 13 4.8 17.5 5.6C14 7 9 8.4 5 8.6Z" fill="var(--st-d)" strokeWidth=".4" />
        <path d="M-6 3C0 6.4 8 7.6 17.6 5.4C19.2 7.6 17 10 13 10.8C6 12.2 -3 11.6 -8 8Z" fill="var(--st-a)" />
        <path d="M7 7.4l1 -3.4l1.2 3.4M12.6 7.2l1.1 -3.8l1.2 3.3" fill="white" strokeWidth=".45" />
        <path
          d="M-9 6C-8 -3 -5 -9 2 -10.4C5.4 -11 8 -9.4 9.6 -7.2C13 -6.6 16 -7.6 18.6 -9C22 -10.6 25.6 -8.4 25.8 -5C26 -1.6 23.6 .4 21 .8C16 1.6 9 1.4 5 4.4C1 7.4 -5 8 -9 6Z"
          fill={`url(#${id}skull)`}
        />
        <path d="M20.4 .8l.9 4.6l1.8 -5.2M14.4 1.4l.7 3l1.3 -3.2M10 2l.6 2.2l1.2 -2.6" fill="white" strokeWidth=".45" />
        <path d="M2 -6.6C5 -8 8 -6.6 10.4 -4C7.4 -2.4 4 -3 2 -6.6Z" fill={lighten('--st-d', 60)} />
        <ellipse cx="6.6" cy="-5" rx=".8" ry="1.7" fill="black" stroke="none" />
        <path d="M.4 -8.6C4 -10.8 8.4 -9.4 11.4 -5.4C8 -7.4 4.6 -7.8 .4 -8.6Z" fill="var(--st-b)" />
        <ellipse cx="21.8" cy="-5.4" rx="1.5" ry=".9" fill={INK} stroke="none" transform="rotate(-24 21.8 -5.4)" />
        <path
          d="M12.4 -5.4C15 -5 17 -5.8 19 -7.2"
          fill="none"
          stroke="white"
          strokeWidth=".9"
          strokeLinecap="round"
          opacity=".6"
        />
        <path d={BEARD} fill="var(--st-b)" />
      </g>
      <g fill="none" strokeLinecap="round">
        <path d={WHISKER} stroke={INK} strokeWidth="2.6" />
        <path d={WHISKER} stroke={lighten('--st-b', 40)} strokeWidth="1.3" />
      </g>
    </g>
  )
}
