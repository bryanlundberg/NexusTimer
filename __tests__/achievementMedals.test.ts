import { describe, expect, it } from 'vitest'
import { formatProgress } from '@/entities/achievement/lib/format-progress'
import { formatRarity } from '@/entities/achievement/lib/format-rarity'
import { GLYPH_PATHS } from '@/entities/achievement/lib/glyph-paths'
import { inset, MEDAL_SHAPES, segmentDashes } from '@/entities/achievement/lib/medal-geometry'
import { ACHIEVEMENT_KINDS, achievementKind } from '@/entities/achievement/model/achievement-kind'
import { ACHIEVEMENTS_CONFIG } from '@/entities/achievement/model/achievements'
import { byCompletion, medalShelves, tallyMedals } from '@/entities/achievement/model/medal-cabinet'
import { medalMaterial } from '@/entities/achievement/model/medal-material'
import { type BadgeFamily, resolveBadges } from '@/entities/achievement/model/resolve-badges'
import { CUBE_CATEGORIES } from '@/shared/const/cube-categories'
import { makeUser } from './fixtures/user'

const family = (id: string, level: number, maxLevel: number, type: BadgeFamily['type'] = 'tiered'): BadgeFamily => ({
  id,
  title: id,
  description: '',
  icon: '',
  type,
  unlocked: level > 0,
  level,
  maxLevel,
  tiers: []
})

describe('achievement medals', () => {
  it('has a glyph for every family', () => {
    const slugs = CUBE_CATEGORIES.map((category) => category.toLowerCase().replace(/\s+/g, '-'))
    const missing = ACHIEVEMENTS_CONFIG.filter(
      ({ id }) => !GLYPH_PATHS[id] && !slugs.includes(id.replace(/^(speed|volume)-/, ''))
    )

    expect(missing.map(({ id }) => id)).toEqual([])
  })

  it('draws no glyph for a family that does not exist', () => {
    const ids = ACHIEVEMENTS_CONFIG.map(({ id }) => id)

    expect(Object.keys(GLYPH_PATHS).filter((id) => !ids.includes(id))).toEqual([])
  })

  it('sorts families into kinds by what they reward', () => {
    expect(achievementKind({ id: 'contributor', type: 'granted' })).toBe('special')
    expect(achievementKind({ id: 'first-year', type: 'computed' })).toBe('special')
    expect(achievementKind({ id: 'speed-megaminx', type: 'tiered' })).toBe('speed')
    expect(achievementKind({ id: 'volume-4x4', type: 'tiered' })).toBe('volume')
    expect(achievementKind({ id: 'daily-streak', type: 'tiered' })).toBe('dedication')
    expect(achievementKind({ id: 'cube-collection', type: 'tiered' })).toBe('explorer')
  })

  it('puts every family of the catalog on exactly one shelf', () => {
    const { families } = resolveBadges({ user: makeUser(), cubes: [] })
    const shelves = medalShelves(families, families)

    expect(shelves.map((shelf) => shelf.kind)).toEqual([...ACHIEVEMENT_KINDS])
    expect(shelves.flatMap((shelf) => shelf.families)).toHaveLength(families.length)
    expect(shelves.reduce((total, shelf) => total + shelf.total, 0)).toBe(families.length)
  })
})

describe('medalMaterial', () => {
  it('goes from bronze to UV as the ladder is climbed', () => {
    expect([0, 1, 2, 3, 4].map((level) => medalMaterial(level, 4))).toEqual([null, 'bronze', 'silver', 'gold', 'uv'])
    expect([1, 3, 4, 6, 7, 9, 10].map((level) => medalMaterial(level, 10))).toEqual([
      'bronze',
      'bronze',
      'silver',
      'silver',
      'gold',
      'gold',
      'uv'
    ])
  })

  it('gives gold to a medal with a single level', () => {
    expect(medalMaterial(1, 1)).toBe('gold')
    expect(medalMaterial(0, 1)).toBeNull()
  })
})

describe('medal cabinet', () => {
  it('tallies medals by metal and keeps the special ones apart', () => {
    const families = [
      family('contributor', 1, 1, 'granted'),
      family('speed-2x2', 4, 4),
      family('speed-4x4', 3, 4),
      family('volume-2x2', 1, 4),
      family('volume-4x4', 0, 4),
      family('big-cubes', 1, 1, 'computed')
    ]

    expect(tallyMedals(families)).toEqual({ special: 1, uv: 1, gold: 2, silver: 0, bronze: 1 })
  })

  it('leads with the medals closest to complete', () => {
    const sorted = [family('a', 3, 10), family('b', 4, 4), family('c', 5, 7)].toSorted(byCompletion)

    expect(sorted.map(({ id }) => id)).toEqual(['b', 'c', 'a'])
  })
})

describe('medal geometry', () => {
  it('insets a square evenly', () => {
    const corners = inset(
      [
        [0, 0],
        [10, 0],
        [10, 10],
        [0, 10]
      ],
      2
    )

    expect(corners.map(([x, y]) => [Math.round(x), Math.round(y)])).toEqual([
      [2, 2],
      [8, 2],
      [8, 8],
      [2, 8]
    ])
  })

  it.each(ACHIEVEMENT_KINDS)('draws the %s shape inside its box', (kind) => {
    const { track, body, face } = MEDAL_SHAPES[kind]

    for (const path of [track, body, face]) {
      const numbers = path.match(/-?[\d.]+/g)!.map(Number)
      expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0)
      expect(Math.max(...numbers)).toBeLessThanOrEqual(96)
    }
  })

  it('fills one dash per level and part of the next', () => {
    expect(segmentDashes(2)).toBe('0.86 0.14 0.86 1000')
    expect(segmentDashes(1.5)).toBe('0.86 0.14 0.43 1000')
    expect(segmentDashes(0.01)).toBe('0.04 1000')
  })
})

describe('medal labels', () => {
  it('shows tiny shares without rounding them to zero', () => {
    expect(formatRarity(0.04, 'en')).toBe('<0.1')
    expect(formatRarity(9.84, 'en')).toBe('9.8')
    expect(formatRarity(41.6, 'en')).toBe('42')
  })

  it('points from the current mark to the next one', () => {
    expect(formatProgress('8.42s -> 8.00s')).toBe('8.42s → 8.00s')
    expect(formatProgress('4 / 5 cubes')).toBe('4 / 5 cubes')
  })
})
