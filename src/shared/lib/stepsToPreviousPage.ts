import { historyDepth } from '@/shared/lib/backDismiss'

const pathOf = (url: string | null) => (url ? new URL(url).pathname : null)

export function stepsToPreviousPage() {
  const history = 'navigation' in window ? window.navigation : null
  const current = history?.currentEntry
  if (!history || !current) return null

  const path = pathOf(current.url)
  const previous = history
    .entries()
    .slice(0, current.index)
    .findLast((entry) => pathOf(entry.url) !== path)
  if (!previous) return null

  const steps = previous.index - current.index
  return historyDepth() > 0 ? steps + 1 : steps
}
