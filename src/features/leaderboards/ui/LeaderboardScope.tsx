'use client'

import { useTranslations } from 'next-intl'
import { useRouter } from '@/shared/config/i18n/navigation'
import Segmented from '@/shared/ui/segmented/Segmented'

const ROUTES = { global: '/leaderboards', friends: '/friends-leaderboard' } as const

type Scope = keyof typeof ROUTES

export default function LeaderboardScope({ value }: { value: Scope }) {
  const t = useTranslations('Index')
  const router = useRouter()

  return (
    <Segmented
      value={value}
      onChange={(scope) => {
        if (scope !== value) router.push(ROUTES[scope])
      }}
      options={[
        { value: 'global', label: t('LeaderboardsPage.scope-global') },
        { value: 'friends', label: t('NavMain.friends') }
      ]}
      layoutId="leaderboard-scope"
      aria-label={t('LeaderboardsPage.scope-label')}
      className="w-full [&>button]:min-h-9 [&>button]:flex-1 [&>button]:justify-center md:w-auto md:[&>button]:flex-none md:[&>button]:px-5"
    />
  )
}
