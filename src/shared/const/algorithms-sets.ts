import {
  DiamondGlyph,
  Grid2Glyph,
  Grid2PlusGlyph,
  Grid3Glyph,
  type GlyphIcon,
  PentagonGlyph,
  TriangleGlyph
} from '@/components/ui/glyph-icons'
import { ALGORITHM_SET_DEFINITIONS, type AlgorithmSetDefinition } from '@nexustimer/algorithms'

const PUZZLE_ICONS: Record<AlgorithmSetDefinition['puzzle'], GlyphIcon> = {
  '2x2x2': Grid2Glyph,
  '3x3x3': Grid3Glyph,
  '4x4x4': Grid2PlusGlyph,
  '5x5x5': Grid2PlusGlyph,
  pyraminx: TriangleGlyph,
  square1: DiamondGlyph,
  megaminx: PentagonGlyph
}

export const ALGORITHM_SETS = ALGORITHM_SET_DEFINITIONS.map((set) => ({ ...set, Icon: PUZZLE_ICONS[set.puzzle] }))

export type ALGORITHM_SET = (typeof ALGORITHM_SETS)[number]
