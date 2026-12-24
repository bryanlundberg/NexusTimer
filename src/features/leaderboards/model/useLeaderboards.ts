import useSWR from 'swr'
import type { LeaderboardsResponse } from '@nexustimer/contracts'

const fetchSolves = async (url: string): Promise<LeaderboardsResponse> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Leaderboard failed with status ${res.status}`)
  return res.json()
}

export const useLeaderboards = (puzzle?: string, smart?: boolean, unique?: boolean) => {
  const params = new URLSearchParams()
  if (puzzle) params.set('puzzle', puzzle)
  if (smart !== undefined) params.set('smart', String(smart))
  if (unique) params.set('unique', 'true')

  const query = params.toString()
  const url = query ? `/api/v1/leaderboards?${query}` : '/api/v1/leaderboards'

  const { data, error, isLoading, mutate } = useSWR<LeaderboardsResponse>(url, fetchSolves)

  return {
    solves: data?.solves,
    nextRefreshAt: data?.nextRefreshAt,
    isLoading,
    isError: error,
    mutate
  }
}
