const MAX_CARDS = 48

export const SOLVE_CARD_ATTRIBUTE = 'data-solve-id'

export type SolveCardClone = { clone: HTMLElement; rect: DOMRect }

export function prefersReducedMotion() {
  return typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function visibleCards(solveIds?: string[]) {
  const wanted = solveIds ? new Set(solveIds) : null
  return Array.from(document.querySelectorAll<HTMLElement>(`[${SOLVE_CARD_ATTRIBUTE}]`))
    .filter((node) => !wanted || wanted.has(node.getAttribute(SOLVE_CARD_ATTRIBUTE) ?? ''))
    .map((node) => ({ node, rect: node.getBoundingClientRect() }))
    .filter(({ rect }) => rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight)
    .slice(0, MAX_CARDS)
}

function cloneCard(node: HTMLElement, rect: DOMRect) {
  const clone = node.cloneNode(true) as HTMLElement
  clone.removeAttribute(SOLVE_CARD_ATTRIBUTE)
  clone.removeAttribute('data-testid')
  clone.querySelectorAll('[data-testid]').forEach((child) => child.removeAttribute('data-testid'))
  clone.tabIndex = -1
  Object.assign(clone.style, {
    position: 'absolute',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: '0'
  })
  return clone
}

export function cloneSolveCards(solveIds?: string[]) {
  const cards = visibleCards(solveIds)
  if (cards.length === 0) return null

  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, { position: 'fixed', inset: '0', pointerEvents: 'none', zIndex: '60' })

  const clones: SolveCardClone[] = cards.map(({ node, rect }) => {
    const clone = cloneCard(node, rect)
    layer.appendChild(clone)
    return { clone, rect }
  })

  document.body.appendChild(layer)
  return { layer, clones }
}
