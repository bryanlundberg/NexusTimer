import { useId } from 'react'
import { range } from '../../lib/geometry'
import { seededRandom } from '../../lib/seeded-random'
import { deepen, lighten } from '../../lib/shades'
import { PlateCanvas } from './PlateCanvas'
import { SceneRibbonBand } from './SceneRibbonBand'
import type { PlateArtProps } from './types'

const TILE = 44
const HALF = TILE / 2
const EDGE = HALF + 0.7
const ACROSS = `M${-EDGE} 0H${EDGE}`
const CORNER = `M0 ${-EDGE}V${-HALF}A${HALF} ${HALF} 0 0 1 ${-HALF} 0H${-EDGE}`
const DYES = ['var(--st-a)', 'var(--st-b)', 'var(--st-c)', lighten('--st-a', 45), 'var(--st-d)']

type PieceShape = 'under' | 'over' | 'corner'
type Piece = readonly [shape: PieceShape, turn: number, side: string]

const buildWeave = (seed: string, width: number) => {
  const random = seededRandom(`ribbon-weave:${seed}`)
  const reach = Math.ceil((width / 2 + 170) / 1.414 / TILE) + 1
  const place = (index: number) => (index - reach + 0.5) * TILE
  const cells = range(reach * 2)
    .flatMap((column) => range(reach * 2).map((row) => ({ column, row, kind: random() })))
    .filter(({ column, row }) => {
      const x = place(column)
      const y = place(row)
      return Math.abs(x - y) * 0.707 < width / 2 + 32 && Math.abs(x + y) * 0.707 < 152
    })

  const parents = new Map<string, string>()
  const rootOf = (side: string): string => {
    const parent = parents.get(side)
    return parent && parent !== side ? rootOf(parent) : side
  }

  const tiles = cells.map(({ column, row, kind }) => {
    const top = `h${column},${row}`
    const right = `v${column + 1},${row}`
    const bottom = `h${column},${row + 1}`
    const left = `v${column},${row}`
    const join = (from: string, to: string) => parents.set(rootOf(from), rootOf(to))
    const tile = (pieces: readonly Piece[]) => ({ x: place(column), y: place(row), pieces })

    if (kind < 0.42) {
      join(left, right)
      join(top, bottom)
      return (column + row) % 2
        ? tile([
            ['under', 0, left],
            ['over', 90, top]
          ])
        : tile([
            ['under', 90, top],
            ['over', 0, left]
          ])
    }
    if (kind < 0.71) {
      join(top, left)
      join(bottom, right)
      return tile([
        ['corner', 0, top],
        ['corner', 180, bottom]
      ])
    }
    join(top, right)
    join(bottom, left)
    return tile([
      ['corner', 90, top],
      ['corner', 270, bottom]
    ])
  })

  const dyed = new Map<string, string>()
  const dyeOf = (side: string) => {
    const root = rootOf(side)
    const dye = dyed.get(root) ?? DYES[dyed.size % DYES.length]
    dyed.set(root, dye)
    return dye
  }

  return tiles.flatMap(({ x, y, pieces }) =>
    pieces.map(([shape, turn, side], index) => ({
      key: `${x},${y},${index}`,
      shape,
      color: dyeOf(side),
      transform: `translate(${x} ${y})${turn ? `rotate(${turn})` : ''}`
    }))
  )
}

export function RibbonWeavePlate({ seed, width }: PlateArtProps) {
  const id = useId()

  return (
    <PlateCanvas width={width}>
      <defs>
        <g id={`${id}under`} fill="none">
          <SceneRibbonBand d={ACROSS} />
        </g>
        <g id={`${id}over`} fill="none">
          <path d="M-18 0H18" stroke="black" strokeOpacity=".18" strokeWidth="38" />
          <path d="M-15 0H15" stroke="black" strokeOpacity=".26" strokeWidth="30" />
          <SceneRibbonBand d={ACROSS} />
        </g>
        <g id={`${id}corner`} fill="none">
          <SceneRibbonBand d={CORNER} />
        </g>
      </defs>
      <rect width={width} height="240" fill={deepen('--st-c', 76)} />
      <g transform={`translate(${width / 2} 120) rotate(45)`}>
        {buildWeave(seed, width).map(({ key, shape, color, transform }) => (
          <use key={key} href={`#${id}${shape}`} transform={transform} color={color} />
        ))}
      </g>
    </PlateCanvas>
  )
}
