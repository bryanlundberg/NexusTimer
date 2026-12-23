import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'

export type PickedByMethod = Record<string, string[]>

const allIds = (slug: string): string[] =>
  ALGORITHM_SETS.find((s) => s.slug === slug)?.algorithms.map((a) => a.id) ?? []

export const resolvePickedIds = (slug: string, picked: PickedByMethod): Set<string> => {
  const all = allIds(slug)
  const saved = new Set(picked[slug] ?? [])
  const valid = all.filter((id) => saved.has(id))
  return new Set(valid.length > 0 ? valid : all)
}

export const savePickedIds = (slug: string, ids: Set<string>, picked: PickedByMethod): PickedByMethod => {
  const { [slug]: _previous, ...rest } = picked
  const kept = allIds(slug).filter((id) => ids.has(id))
  if (kept.length === 0 || kept.length === allIds(slug).length) return rest
  return { ...rest, [slug]: kept }
}
