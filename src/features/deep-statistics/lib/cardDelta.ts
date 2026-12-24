import formatTime from '@/shared/lib/formatTime'
import { StatisticScope } from '@/shared/types/statistics'
import { StatisticCardDef } from '@/features/deep-statistics/model/statisticCards'

export function cardDelta(card: StatisticCardDef, mainScope: StatisticScope, sessionScope: StatisticScope) {
  const main = card.raw(mainScope)
  const session = card.raw(sessionScope)
  if (main === null || session === null || main === session) return null
  if (card.comparison !== 'lower-better' && card.comparison !== 'higher-better') return null

  const isLower = session < main
  const difference = Math.abs(session - main)

  return {
    improved: isLower === (card.comparison === 'lower-better'),
    text: `${isLower ? '▼' : '▲'} ${card.comparison === 'lower-better' ? formatTime(difference) : `${difference.toFixed(1)}%`}`
  }
}
