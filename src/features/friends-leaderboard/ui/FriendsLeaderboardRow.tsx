'use client'

import { type FriendsLeaderboardRow as Row, profilePath } from '@nexustimer/contracts'
import { useLocale, useTranslations } from 'next-intl'
import { useRouter } from '@/shared/config/i18n/navigation'
import dayjs from '@/shared/lib/dayjs'
import LeaderboardRow from '@/features/leaderboards-table/ui/LeaderboardRow'

interface FriendsLeaderboardRowProps {
  id?: string
  row: Row
  rank: number
}

export default function FriendsLeaderboardRow({ id, row, rank }: FriendsLeaderboardRowProps) {
  const t = useTranslations('Index.LeaderboardsPage.friends')
  const locale = useLocale()
  const router = useRouter()
  const date = row.achievedAt ? dayjs(row.achievedAt).locale(locale).format('ll') : null
  const count = t('solves-count', { count: row.count })

  return (
    <LeaderboardRow
      id={id}
      rank={rank}
      user={row.user}
      time={row.time}
      meta={[date, count].filter(Boolean).join(' · ')}
      cells={[
        { value: count, wide: true },
        { value: date ?? '', wide: true }
      ]}
      isViewer={row.isSelf}
      onOpen={() => router.push(profilePath(row.user._id))}
    />
  )
}
