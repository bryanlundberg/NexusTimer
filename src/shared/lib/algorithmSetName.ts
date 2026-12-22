import type { ALGORITHM_SET } from '@/shared/const/algorithms-sets'

const PUZZLE_PREFIX: Record<ALGORITHM_SET['puzzle'], string> = {
  '2x2x2': '2x2',
  '3x3x3': '',
  '4x4x4': '4x4',
  '5x5x5': '5x5',
  pyraminx: 'Pyraminx',
  square1: 'Square-1',
  megaminx: 'Megaminx'
}

const PUZZLE_SUFFIX = /-(4x4|5x5|SQ1)$/

export function algorithmSetName({ title, puzzle }: Pick<ALGORITHM_SET, 'title' | 'puzzle'>): string {
  return `${PUZZLE_PREFIX[puzzle]} ${title.replace(PUZZLE_SUFFIX, '')}`.trim()
}
