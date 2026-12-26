import { polar, polygon, range } from '../../lib/geometry'
import { ribbon, ribbonLane, ribbonPoint } from '../../lib/ribbon'
import { coords, fixed, polyline } from '../../lib/ribbonPath'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import styles from './SerpentFrame.module.css'
import type { LayeredFrameProps } from './types'

const RADIUS = 51
const EDGE = deepen('--st-c', 68)

const BODY = ribbon(
  range(121).map((index) => polar(RADIUS, 13 + (index / 120) * 339)),
  (progress) => (progress < 0.05 ? 7 + progress * 14 : 7.7 * (1 - ((progress - 0.05) / 0.95) ** 2.6) + 1.1)
)

const SCALES = range(19)
  .map((index) => {
    const start = index * 5 + 5
    return polygon([
      BODY.spine[start],
      ribbonPoint(BODY, start + 2, 0, 0.5),
      BODY.spine[start + 5],
      ribbonPoint(BODY, start + 2, 1, 0.5)
    ])
  })
  .join('')

const BELLY = polyline(ribbonLane(BODY, 1, 0.86, 4, 108))
const SHINE = polyline(ribbonLane(BODY, 0, 0.8, 4, 104))
const HEAD = coords(polar(RADIUS, 8))
const [THROAT_X, THROAT_Y] = polar(RADIUS, 1).map((value) => fixed(value))

export function SerpentFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') {
    return (
      <FrameCanvas>
        <g className={styles.coil}>
          <g transform={`translate(${HEAD}) rotate(8)`}>
            <g className={styles.bite} strokeLinejoin="round" strokeLinecap="round">
              <path
                d="M13 1C6 1.5 1 2 -3 2.2C-7 3.6 -12 4.6 -16.6 5.4C-17.6 8.4 -13 10.6 -7 11.4C0 12.4 7 11.4 13 8.2Z"
                fill="var(--st-a)"
                stroke={EDGE}
                strokeWidth="1.1"
              />
              <path d="M-14.6 7.4C-8 9.6 2 9.6 12 5.8" fill="none" stroke={lighten('--st-b', 45)} strokeWidth="1.8" />
              <path
                d="M-13.8 -3.4L-12 3.4L-9.8 -2.6ZM-13.2 5.4L-12 1.6L-10.6 5Z"
                fill="white"
                stroke={EDGE}
                strokeWidth="0.4"
              />
              <path
                d="M13 -8.4C8 -11.6 2 -12.8 -3 -11.8C-9 -10.6 -15 -7.6 -18.6 -4.8C-20.4 -3 -19.6 -1.2 -17.4 -1.2C-12 -1.6 -7 -2.2 -3 1.4C2 4 8 3.6 13 4Z"
                fill="var(--st-a)"
                stroke={EDGE}
                strokeWidth="1.1"
              />
              <path d="M12 -6.4C6 -9.6 0 -10.4 -5 -8.8" fill="none" stroke={lighten('--st-b', 50)} strokeWidth="1.5" />
              <path d="M6 -4.6l3.4 2.4l-3.4 2.4l-3 -2.4ZM12.6 -5l2.6 2.6l-2.6 2.6" fill="var(--st-c)" />
              <circle cx="-5.4" cy="-5.4" r="3.1" fill={lighten('--st-b', 60)} stroke={EDGE} strokeWidth="0.8" />
              <ellipse cx="-5.8" cy="-5.4" rx="0.95" ry="2.7" fill="black" />
              <path d="M-9.4 -8.2Q-5 -10.4 -1.4 -7" fill="none" stroke={EDGE} strokeWidth="1.5" />
              <circle cx="-16.4" cy="-3.8" r="0.75" fill={EDGE} />
            </g>
          </g>
        </g>
      </FrameCanvas>
    )
  }

  return (
    <FrameCanvas>
      <g className={styles.coil}>
        <ellipse cx={THROAT_X} cy={THROAT_Y} rx="10" ry="4.6" fill={EDGE} />
        <path d={BODY.outline} fill="var(--st-a)" stroke={EDGE} strokeWidth="1.3" strokeLinejoin="round" />
        <path d={BELLY} fill="none" stroke={deepen('--st-a', 40)} strokeWidth="1.6" opacity="0.7" />
        <path
          d={SCALES}
          fill={lighten('--st-b', 12)}
          stroke={deepen('--st-c', 45)}
          strokeWidth="0.7"
          strokeLinejoin="round"
        />
        <path d={SHINE} fill="none" stroke="white" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
      </g>
    </FrameCanvas>
  )
}
