import { polar, range } from '../../lib/geometry'
import { polyline } from '../../lib/ribbonPath'
import { deepen, lighten, type AccentVar } from '../../lib/shades'
import styles from './BraidFrame.module.css'
import { FrameCanvas } from './FrameCanvas'
import type { LayeredFrameProps } from './types'

interface Strand {
  key: string
  path: string
  tone: AccentVar
  shine?: string
}

const TURNS = 6
const PIECES = TURNS * 6
const TONES: readonly AccentVar[] = ['--st-a', '--st-c', '--st-b']

const strandPath = (piece: number, from: number, to: number) =>
  polyline(
    range(7).map((step) => {
      const phase = from + ((to - from) * step) / 6
      const wave = Math.sin(((phase + (piece % 2) * 180) * Math.PI) / 180)
      return polar(52.4 + 5.6 * wave, (piece * 60 + phase) / TURNS)
    })
  )

const overStrand = (piece: number, from: number, key: string): Strand => ({
  key,
  path: strandPath(piece, from, 80),
  tone: TONES[piece % 3],
  shine: strandPath(piece, 4, 56)
})

const STRANDS: readonly Strand[] = [
  ...range(PIECES).map((piece) => ({
    key: `under-${piece}`,
    path: strandPath(piece, -34, 154),
    tone: TONES[piece % 3]
  })),
  ...range(PIECES)
    .reverse()
    .map((piece) => overStrand(piece, -16, `over-${piece}`)),
  overStrand(PIECES - 1, 26, 'end')
]

export function BraidFrame({ layer }: LayeredFrameProps) {
  if (layer === 'front') return null

  return (
    <FrameCanvas>
      <g className={styles.roll} fill="none">
        {STRANDS.map(({ key, path, tone, shine }) => (
          <g key={key}>
            <path d={path} stroke={deepen(tone, 64)} strokeWidth="8" />
            <path d={path} stroke={`var(${tone})`} strokeWidth="6" />
            {shine && <path d={shine} stroke={lighten(tone, 55)} strokeWidth="1.5" strokeLinecap="round" />}
          </g>
        ))}
      </g>
    </FrameCanvas>
  )
}
