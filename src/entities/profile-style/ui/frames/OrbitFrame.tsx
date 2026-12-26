import { darken, lighten, type AccentVar } from '../../lib/shades'
import styles from './frames.module.css'

const CUBELETS: { x: number; y: number; size: number; accent: AccentVar; front: boolean }[] = [
  { x: 60 + 57 * Math.cos(2.35), y: 60 + 24 * Math.sin(2.35), size: 9.5, accent: '--st-a', front: true },
  { x: 60 + 57 * Math.cos(0.42), y: 60 + 24 * Math.sin(0.42), size: 6.4, accent: '--st-b', front: true },
  { x: 60 + 57 * Math.cos(-0.95), y: 60 + 24 * Math.sin(-0.95), size: 5, accent: '--st-c', front: false }
]

export function OrbitFrame({ layer }: { layer: 'back' | 'front' }) {
  const front = layer === 'front'

  return (
    <svg viewBox="0 0 120 120" className={styles.art}>
      <g transform="rotate(-24 60 60)" fill="none">
        <path
          d={front ? 'M3 60A57 24 0 0 0 117 60' : 'M3 60A57 24 0 0 1 117 60'}
          stroke="var(--st-a)"
          strokeWidth={front ? 2.6 : 1.8}
          opacity={front ? 1 : 0.55}
        />
        <path
          d={front ? 'M-2 60A62 29 0 0 0 122 60' : 'M-2 60A62 29 0 0 1 122 60'}
          stroke="var(--st-b)"
          strokeWidth="1"
          opacity={front ? 0.7 : 0.35}
        />
      </g>
      {CUBELETS.filter((cubelet) => cubelet.front === front).map(({ x, y, size, accent }) => (
        <g
          key={accent}
          transform={`rotate(-24 60 60) translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(24) scale(${size / 10})`}
        >
          <g className={styles.cubelet}>
            <path d="M0 -10L8.66 -5L0 0L-8.66 -5Z" fill={lighten(accent, 42)} />
            <path d="M-8.66 -5L0 0V10L-8.66 5Z" fill={`var(${accent})`} />
            <path d="M8.66 -5L0 0V10L8.66 5Z" fill={darken(accent, 30)} />
          </g>
        </g>
      ))}
    </svg>
  )
}
