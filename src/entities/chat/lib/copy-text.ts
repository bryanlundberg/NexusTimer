import { decodeSolveCard, formatSolveCardTime, SOLVE_CARD_PATTERN } from '@/entities/chat/lib/solve-card'

export function copyText(text: string): string {
  return text.replace(SOLVE_CARD_PATTERN, (token, body: string) => {
    const solve = decodeSolveCard(body)
    return solve ? `${solve.puzzle} · ${formatSolveCardTime(solve)}\n${solve.scramble}` : token
  })
}
