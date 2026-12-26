import { polar, range } from '../../lib/geometry'
import { coords, fixed, polyline } from '../../lib/ribbonPath'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'
import styles from './ZodiacFrame.module.css'

const STARS = 16

const flarePath = (size: number) => {
  const [tip, waist] = [fixed(size), fixed(size * 0.13)]
  const [minusTip, minusWaist] = [fixed(-size), fixed(-size * 0.13)]
  return `M0 ${minusTip}Q${waist} ${minusWaist} ${tip} 0Q${waist} ${waist} 0 ${tip}Q${minusWaist} ${waist} ${minusTip} 0Q${minusWaist} ${minusWaist} 0 ${minusTip}Z`
}

const buildSky = () => {
  const random = seededRandom('zodiac7')
  const stars = range(STARS).map((index) => {
    const bright = index % 4 === 0
    const radius = bright ? 56 + random() * 2 : 48.5 + random() * 9
    const center = polar(radius, index * 22.5 + 38 + (random() - 0.5) * 9)
    const size = bright ? 9 + random() * 3 : 1.5 + random() * 0.9
    return {
      center,
      radius: fixed(size),
      flare: bright ? { outer: flarePath(size), inner: flarePath(size * 0.55) } : null,
      delay: `${index * 45}ms`
    }
  })
  const links = stars
    .map(({ center }, index) => polyline([center, stars[(index + 1) % STARS].center]))
    .filter((_, index) => index % 5 !== 4)
  const dust = range(46).map(() => {
    const [x, y] = polar(45.5 + random() * 12, random() * 360)
    return { x: fixed(x), y: fixed(y), radius: fixed(0.25 + random() * 0.45) }
  })
  return { stars, links, dust }
}

const SKY = buildSky()

const TICKS = range(72)
  .map((index) => polyline([polar(60, index * 5), polar(index % 6 ? 58.6 : 56.8, index * 5)]))
  .join('')

export function ZodiacFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <circle cx="60" cy="60" r="52" fill="none" stroke={deepen('--st-c', 74)} strokeWidth="18" />
      <circle cx="60" cy="60" r="61" fill="none" stroke="var(--st-a)" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="43.8" fill="none" stroke="var(--st-a)" strokeWidth="2.4" />
      <path d={TICKS} stroke={lighten('--st-a', 30)} strokeWidth="0.7" />
      <g fill="white" opacity="0.75">
        {SKY.dust.map(({ x, y, radius }) => (
          <circle key={`${x} ${y}`} cx={x} cy={y} r={radius} />
        ))}
      </g>
      <g stroke={lighten('--st-a', 55)} strokeWidth="1.1" strokeLinecap="round">
        {SKY.links.map((link) => (
          <path key={link} className={styles.link} pathLength="1" d={link} />
        ))}
      </g>
      {SKY.stars.map(({ center, radius, flare, delay }) => (
        <g key={delay} transform={`translate(${coords(center)})`}>
          <g className={styles.twinkle} style={{ animationDelay: delay }}>
            {flare ? (
              <>
                <path
                  d={flare.outer}
                  fill={lighten('--st-b', 50)}
                  stroke={deepen('--st-c', 74)}
                  strokeWidth="1.6"
                  paintOrder="stroke"
                  strokeLinejoin="round"
                />
                <path d={flare.inner} fill="white" />
              </>
            ) : (
              <circle r={radius} fill="white" />
            )}
          </g>
        </g>
      ))}
    </FrameCanvas>
  )
}
