import { SolveTab } from '@/shared/types/enums'
import { cloneSolveCards, prefersReducedMotion } from '@/shared/lib/solveCardClones'

const FLIGHT_MS = 560
const STAGGER_MS = 16
const MAX_STAGGER_MS = 320
const LIFT_PX = 28

export const SOLVES_TAB_ATTRIBUTE = 'data-solves-tab'

export function flySolvesToTab(tab: SolveTab, solveIds?: string[]) {
  if (prefersReducedMotion()) return

  const target = document.querySelector(`[${SOLVES_TAB_ATTRIBUTE}="${tab}"]`)?.closest('button')
  if (!target) return

  const cards = cloneSolveCards(solveIds)
  if (!cards) return

  const goal = target.getBoundingClientRect()
  const goalX = goal.left + goal.width / 2
  const goalY = goal.top + goal.height / 2
  const step = Math.min(STAGGER_MS, MAX_STAGGER_MS / cards.clones.length)

  const flights = cards.clones.map(({ clone, rect }, index) => {
    const dx = goalX - (rect.left + rect.width / 2)
    const dy = goalY - (rect.top + rect.height / 2)
    return clone.animate(
      [
        { transform: 'translate(0, 0) scale(1)', opacity: 1 },
        { transform: `translate(${dx * 0.3}px, ${dy * 0.3 - LIFT_PX}px) scale(0.72)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.06)`, opacity: 0.2 }
      ],
      { duration: FLIGHT_MS, delay: index * step, easing: 'cubic-bezier(0.5, 0, 0.2, 1)', fill: 'both' }
    ).finished
  })

  Promise.allSettled(flights).then(() => {
    cards.layer.remove()
    target.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], {
      duration: 280,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
    })
  })
}
