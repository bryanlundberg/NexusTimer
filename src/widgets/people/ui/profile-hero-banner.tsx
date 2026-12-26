'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { UserDocument } from '@/entities/user/model/user'
import { useLocale, useTranslations } from 'next-intl'
import dayjs from '@/shared/lib/dayjs'
import { BackButton } from '@/shared/ui/back-bar/BackButton'
import { WcaBadge } from '@/shared/ui/wca-badge/WcaBadge'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import { getCountryName } from '@/shared/lib/getCountryName'
import { ProfileTraits } from '@/entities/user/ui/ProfileTraits'
import { replayFrame } from '@/entities/profile-style/lib/replayFrame'
import { useProfileStyle } from '@/entities/profile-style/model/useProfileStyle'
import { FramedAvatar } from '@/entities/profile-style/ui/FramedAvatar'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import { StyleEmblem } from '@/entities/profile-style/ui/StyleEmblem'
import { cn } from '@/shared/lib/utils'
import { parseProfileLink } from '@/shared/lib/profile-links'
import { PresenceIndicator } from '@/features/presence/ui/PresenceIndicator'
import { usePresence, resolvePresenceDisplay } from '@/features/presence/model/usePresence'
import { useSession } from '@/shared/model/useSession'
import { ProfileContactInfo } from '@/widgets/people/ui/profile-contact-info'
import styles from './profile-scene.module.css'

interface Props {
  user: UserDocument
  aside?: React.ReactNode
  corner?: React.ReactNode
  children?: React.ReactNode
}

const VEIL = 'bg-background/(--art-glass) backdrop-blur-xl dark:backdrop-brightness-65'
const CHIP = cn(
  styles.panel,
  'notch-bl-tr overflow-clip bg-background/75 [--notch-cut:9px] [&_:focus-visible]:ring-inset'
)

export function ProfileHeroBanner({ user, aside, corner, children }: Props) {
  const locale = useLocale()
  const t = useTranslations('Index.PeoplePage.hero')

  const memberSince = dayjs(user.createdAt).locale(locale).format('MMM YYYY')

  const styled = useProfileStyle(user)
  const { status } = useSession()
  const isSignedIn = status === 'authenticated'
  const presence = usePresence(isSignedIn ? user._id : null)
  const presenceDisplay = resolvePresenceDisplay(presence)
  const hasContactInfo = (user.links ?? []).some((link) => parseProfileLink(link) !== null)

  return (
    <div
      className={cn(
        'relative w-full px-4 md:px-6',
        styled
          ? 'pt-11 pb-6 @2xl/profile:flex @2xl/profile:min-h-88 @2xl/profile:flex-col @2xl/profile:justify-center @2xl/profile:pt-12'
          : 'pt-8 pb-5 @2xl/profile:pt-10'
      )}
    >
      {corner && (
        <>
          <div className={cn('absolute top-2 left-2 z-10 md:hidden', styled && CHIP)}>
            <BackButton href="/people" />
          </div>
          <div
            className={cn(
              'absolute top-2 right-2 z-10 flex items-center md:right-4',
              styled && [CHIP, 'md:@2xl/profile:top-6 md:@2xl/profile:right-6']
            )}
          >
            {corner}
          </div>
        </>
      )}

      <div className={cn('flex justify-between gap-8', styled ? 'items-center' : 'items-start')}>
        <div
          className={cn(
            'flex min-w-0 flex-1 flex-col items-center gap-4 text-center @2xl/profile:flex-row @2xl/profile:text-left',
            styled ? '@2xl/profile:gap-8' : '@2xl/profile:items-start @2xl/profile:gap-6'
          )}
        >
          <div
            data-style-play={styled ? '' : undefined}
            onPointerEnter={styled ? replayFrame : undefined}
            className={cn('relative shrink-0', styled && '@2xl/profile:mx-6')}
          >
            <FramedAvatar frame={styled?.style.frame ?? 'none'} seed={user._id}>
              <Avatar className={cn('size-28 rounded-full', styled ? '@2xl/profile:size-40' : '@2xl/profile:size-36')}>
                <AvatarImage className="object-cover" src={user.image} alt={user.name} />
                <AvatarFallback className="rounded-full text-3xl font-bold">
                  {user.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </FramedAvatar>
            {isSignedIn && presenceDisplay !== 'offline' && presenceDisplay !== 'unknown' && (
              <PresenceIndicator
                state={presenceDisplay}
                className="absolute right-1.5 bottom-1.5 z-20 rounded-full bg-background p-1"
                dotClassName="size-3.5"
              />
            )}
          </div>

          <div
            className={cn(
              'flex w-full min-w-0 flex-1 flex-col items-center gap-2 @2xl/profile:items-start',
              styled && [styles.onArt, 'relative mt-4 @2xl/profile:mt-0 @2xl/profile:w-auto @2xl/profile:flex-initial']
            )}
          >
            {styled && <span aria-hidden className={cn(styles.veil, VEIL)} />}
            <div className="flex max-w-full flex-col gap-1">
              <h1 className="max-w-full font-display text-[1.75rem] leading-tight font-bold tracking-tight wrap-break-word @2xl/profile:text-4xl">
                {styled ? (
                  <>
                    <StyledName variant={styled.style.name}>{user.name}</StyledName>
                    <span className="ml-2.5 inline-block align-[-0.14em] empty:hidden">
                      <StyleEmblem
                        shape={styled.style.emblem}
                        months={styled.months}
                        className="size-7 @2xl/profile:size-8"
                      />
                    </span>
                  </>
                ) : (
                  user.name
                )}
              </h1>
              {(user.username || user.pronoun) && (
                <p className="flex max-w-full min-w-0 items-baseline justify-center gap-2 text-[15px] text-muted-foreground @2xl/profile:justify-start">
                  {user.username && <span className="truncate font-medium">@{user.username}</span>}
                  {user.pronoun && <span className="shrink-0">{user.pronoun}</span>}
                </p>
              )}
            </div>

            <div className="flex max-w-full flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-sm @2xl/profile:justify-start">
              {user.goal && (
                <span className="bg-primary/15 px-2.5 py-1 text-[13px] leading-none font-semibold">{user.goal}</span>
              )}
              {user.country && (
                <span className="flex items-center gap-1.5">
                  <CountryFlag code={user.country} className="shrink-0" />
                  {getCountryName(user.country, locale)}
                </span>
              )}
              {user.wcaId && (
                <WcaBadge wcaId={user.wcaId} showCode className="shrink-0 text-sm font-normal" iconClassName="size-4" />
              )}
              <ProfileTraits method={user.method} mainColors={user.mainColors} />
            </div>

            {user.bio && (
              <p className="max-w-prose text-[15px] leading-relaxed text-pretty wrap-break-word">{user.bio}</p>
            )}

            <p className="flex flex-wrap items-center justify-center gap-x-2 text-[13px] text-muted-foreground @2xl/profile:justify-start">
              <span>{t('member-since', { date: memberSince })}</span>
              {hasContactInfo && (
                <>
                  <span className="opacity-50">·</span>
                  <ProfileContactInfo name={user.name} links={user.links ?? []} />
                </>
              )}
            </p>

            {children}
          </div>
        </div>

        {aside}
      </div>
    </div>
  )
}
