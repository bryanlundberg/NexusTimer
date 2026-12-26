import { useMemo } from 'react'
import { STYLED_USERS_LIMIT, type StyledUser } from '@nexustimer/contracts'
import useSWR from 'swr'
import { accountStyle } from '../lib/accountStyle'
import type { StyledProfile } from './types'

const fetchStyles = async (url: string): Promise<StyledUser[]> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`GET ${url} failed (${response.status})`)
  return response.json()
}

const byUser = (users: StyledUser[]) => {
  const styles = new Map<string, StyledProfile>()
  for (const user of users) {
    const styled = accountStyle(user)
    if (styled) styles.set(user._id, styled)
  }
  return styles
}

export function useProfileStyles(userIds: string[]): Map<string, StyledProfile> {
  const ids = userIds.slice(0, STYLED_USERS_LIMIT).toSorted().join(',')
  const { data } = useSWR(ids ? `/api/v1/users/profile-style?ids=${ids}` : null, fetchStyles, {
    keepPreviousData: true
  })
  return useMemo(() => byUser(data ?? []), [data])
}
