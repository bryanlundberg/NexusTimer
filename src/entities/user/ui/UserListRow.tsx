'use client'

import type { ReactNode, Ref } from 'react'
import { Link } from '@/shared/config/i18n/navigation'
import { profilePath } from '@nexustimer/contracts'
import { useLocale, useTranslations } from 'next-intl'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import dayjs from '@/shared/lib/dayjs'
import { cn } from '@/shared/lib/utils'
import { Layers } from '@/shared/types/enums'
import { getCountryName } from '@/shared/lib/getCountryName'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import { PresenceIndicator } from '@/features/presence/ui/PresenceIndicator'
import { resolvePresenceDisplay, type PresenceState } from '@/features/presence/model/usePresence'

export interface UserListRowUser {
  _id: string
  name: string
  username?: string
  image: string
  country?: string
  wcaId?: string
  pronoun?: string
  method?: string
  bio?: string
  mainColors?: Layers[]
  links?: string[]
  createdAt?: string | Date
}

interface Props {
  user: UserListRowUser
  presence?: PresenceState
  meta?: string | null
  actions?: ReactNode
  stackActions?: boolean
  avatarRef?: Ref<HTMLDivElement>
  rootRef?: Ref<HTMLDivElement>
}

export function UserListRow({ user, presence, meta, actions, stackActions = false, avatarRef, rootRef }: Props) {
  const tHero = useTranslations('Index.PeoplePage.hero')
  const locale = useLocale()

  const memberSince = user.createdAt
    ? tHero('member-since', { date: dayjs(user.createdAt).locale(locale).format('MMM YYYY') })
    : null
  const footer = meta || memberSince

  return (
    <div
      ref={rootRef}
      className={cn(
        'flex gap-2 px-4 py-3.5 border-b border-border/40 last:border-b-0',
        'transition-colors duration-150 hover:bg-muted/40 has-[a:active]:bg-muted/60',
        stackActions ? 'flex-col gap-3 sm:flex-row sm:items-center' : 'items-center'
      )}
    >
      <Link
        href={profilePath(user._id, user.username)}
        className="flex items-center gap-3.5 min-w-0 flex-1 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <div ref={avatarRef} className="relative shrink-0">
          <Avatar className="size-12 rounded-full">
            <AvatarImage className="object-cover" src={user.image} alt={user.name} />
            <AvatarFallback className="rounded-full text-sm font-bold">
              {user.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {presence && (
            <PresenceIndicator
              state={resolvePresenceDisplay(presence)}
              className="absolute -bottom-0.5 -right-0.5 rounded-full bg-background p-px"
              dotClassName="size-2.5"
            />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1 leading-tight">
          <span className="flex min-w-0 items-baseline gap-1.5">
            <span className="truncate text-base font-semibold">{user.name}</span>
            {user.pronoun && <span className="shrink-0 text-xs text-muted-foreground">{user.pronoun}</span>}
          </span>

          {(user.username || user.country) && (
            <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-muted-foreground">
              {user.username && <span className="min-w-0 truncate">@{user.username}</span>}
              {user.username && user.country && <span className="shrink-0 opacity-40">·</span>}
              {user.country && (
                <span className="flex max-w-[60%] shrink-0 items-center gap-1.5">
                  <CountryFlag code={user.country} className="shrink-0" />
                  <span className="truncate">{getCountryName(user.country, locale)}</span>
                </span>
              )}
            </span>
          )}

          {footer && <span className="truncate text-[13px] text-muted-foreground">{footer}</span>}
        </div>
      </Link>

      {actions && (
        <div className={cn('flex items-center gap-1.5', stackActions ? 'sm:shrink-0' : 'shrink-0')}>{actions}</div>
      )}
    </div>
  )
}
