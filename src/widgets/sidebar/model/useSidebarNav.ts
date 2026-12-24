'use client'

import { useMemo, type ElementType } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { PlusGlyph, type GlyphIcon } from '@/components/ui/glyph-icons'
import {
  TimerNavIcon,
  SolvesNavIcon,
  StatsNavIcon,
  CubeNavIcon,
  SettingsNavIcon,
  TrainerNavIcon,
  AlgorithmsNavIcon,
  PeopleNavIcon,
  FriendsNavIcon,
  MessagesNavIcon,
  LeaderboardsNavIcon,
  FriendsLeaderboardNavIcon,
  FreePlayNavIcon,
  WcaAnalysisNavIcon
} from '@/components/ui/nav-icons-solid'
import { useCubeActions } from '@/features/manage-cubes/model/useCubeActions'
import { ALGORITHM_SET_CATALOG } from '@nexustimer/algorithms/sets'
import { formatBadgeCount } from '@/shared/lib/badge-count'
import { useFriends } from '@/entities/friendship/model/useFriends'
import { useInbox } from '@/entities/chat/model/useInbox'
import { wcaAnalysisUrl } from '@/widgets/landing/lib/wcaAnalysis'

export type SectionKey = 'platform' | 'training' | 'social' | 'compete'

export interface SidebarNavItem {
  title: string
  url: string
  icon: ElementType
  badge?: string
  external?: boolean
  action?: { icon: GlyphIcon; label: string; onClick: () => void }
  items?: { title: string; url: string }[]
}

export interface SidebarNavSection {
  key: SectionKey
  label: string
  items: SidebarNavItem[]
}

export function useSidebarNav(): SidebarNavSection[] {
  const t = useTranslations('Index')
  const locale = useLocale()
  const { handleCreate } = useCubeActions()
  const { data: friends } = useFriends()
  const { data: inbox } = useInbox()
  const incomingRequests = friends?.incoming?.length ?? 0
  const unreadMessages = inbox?.totalUnread ?? 0

  return useMemo(
    () => [
      {
        key: 'platform',
        label: t('NavMain.platform'),
        items: [
          { title: t('NavMain.timer'), url: '/app', icon: TimerNavIcon },
          { title: t('NavMain.solves'), url: '/solves', icon: SolvesNavIcon },
          { title: t('NavMain.statistics'), url: '/stats', icon: StatsNavIcon },
          {
            title: t('NavMain.cubes'),
            url: '/cubes',
            icon: CubeNavIcon,
            action: { icon: PlusGlyph, label: t('CubesPage.new-collection'), onClick: handleCreate }
          },
          { title: t('NavMain.settings'), url: '/options', icon: SettingsNavIcon }
        ]
      },
      {
        key: 'social',
        label: t('NavMain.social'),
        items: [
          { title: t('NavMain.community'), url: '/people', icon: PeopleNavIcon },
          {
            title: t('NavMain.friends'),
            url: '/friends',
            icon: FriendsNavIcon,
            badge: incomingRequests > 0 ? formatBadgeCount(incomingRequests) : undefined
          },
          {
            title: t('NavMain.messages'),
            url: '/messages',
            icon: MessagesNavIcon,
            badge: unreadMessages > 0 ? formatBadgeCount(unreadMessages) : undefined
          }
        ]
      },
      {
        key: 'compete',
        label: t('NavMain.compete'),
        items: [
          {
            title: 'WCA Analysis',
            url: wcaAnalysisUrl(locale),
            icon: WcaAnalysisNavIcon,
            badge: t('NavMain.new'),
            external: true
          },
          { title: t('NavMain.leaderboards'), url: '/leaderboards', icon: LeaderboardsNavIcon },
          { title: t('NavMain.friends-leaderboard'), url: '/friends-leaderboard', icon: FriendsLeaderboardNavIcon },
          { title: t('NavMain.free-play'), url: '/free-play', icon: FreePlayNavIcon }
        ]
      },
      {
        key: 'training',
        label: t('NavMain.training'),
        items: [
          { title: t('NavMain.trainer'), url: '/algorithms/trainer', icon: TrainerNavIcon },
          {
            title: t('AlgorithmsPage.title'),
            url: '/algorithms',
            icon: AlgorithmsNavIcon,
            items: ALGORITHM_SET_CATALOG.map((set) => ({
              title: set.title.toUpperCase(),
              url: `/algorithms/${set.slug.toLowerCase()}`
            }))
          }
        ]
      }
    ],
    [t, locale, handleCreate, incomingRequests, unreadMessages]
  )
}
