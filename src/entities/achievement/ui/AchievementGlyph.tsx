import { CUBE_CATEGORIES, type CubeCategory } from '@/shared/const/cube-categories'
import { CubeCategoryIcon } from '@/shared/ui/cube-category-icon/CubeCategoryIcon'
import { GLYPH_PATHS } from '../lib/glyph-paths'

const CATEGORY_BY_SLUG = new Map<string, CubeCategory>(
  CUBE_CATEGORIES.map((category) => [category.toLowerCase().replace(/\s+/g, '-'), category])
)

export function AchievementGlyph({ id, className }: { id: string; className?: string }) {
  const paths = GLYPH_PATHS[id]

  if (!paths) {
    const category = CATEGORY_BY_SLUG.get(id.replace(/^(speed|volume)-/, ''))
    return category ? <CubeCategoryIcon category={category} className={className} /> : null
  }

  return (
    <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden className={className}>
      {paths.soft && <path d={paths.soft} opacity="0.5" />}
      {paths.solid && <path d={paths.solid} />}
      {paths.line && <path d={paths.line} fill="none" stroke="currentColor" strokeWidth="2" />}
    </svg>
  )
}
