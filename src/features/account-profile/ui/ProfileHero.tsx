'use client'
import { useLocale, useTranslations } from 'next-intl'
import { profilePath } from '@nexustimer/contracts'
import type { ClientSession } from '@/shared/config/auth/auth-client'
import { Link } from '@/shared/config/i18n/navigation'
import { ExternalGlyph, EyeGlyph } from '@/components/ui/glyph-icons'
import { buttonVariants } from '@/components/ui/button'
import { AvatarUploader } from '@/features/update-user-avatar/ui/AvatarUploader'
import { EditStyleLink } from '@/features/account-profile/ui/EditStyleLink'
import { WcaBadge } from '@/shared/ui/wca-badge/WcaBadge'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import { getCountryName } from '@/shared/lib/getCountryName'
import { cn } from '@/shared/lib/utils'
import { Layers } from '@/shared/types/enums'
import { ProfileTraits } from '@/entities/user/ui/ProfileTraits'
import { ProfileLinks } from '@/entities/user/ui/ProfileLinks'

interface ProfileHeroProps {
  session: ClientSession
  name?: string
  isPreview?: boolean
  bio?: string
  wcaId?: string
  country?: string
  method?: string
  mainColors?: Layers[]
  links?: string[]
}

export default function ProfileHero({
  session,
  name,
  isPreview = false,
  bio,
  wcaId,
  country,
  method,
  mainColors,
  links
}: ProfileHeroProps) {
  const t = useTranslations('Index.AccountPage')
  const locale = useLocale()

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:gap-6">
      <div className="flex min-w-0 flex-1 items-center gap-4 sm:items-start sm:gap-6">
        <AvatarUploader />

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2">
            <h1 className="max-w-full truncate font-display text-2xl leading-tight font-bold tracking-tight">
              {name || session.user?.name}
            </h1>
            {wcaId && <WcaBadge wcaId={wcaId} />}
          </div>

          <p className="truncate text-[15px] text-muted-foreground sm:text-sm">{session.user?.email}</p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] sm:text-sm">
            {country && (
              <span className="flex items-center gap-1.5">
                <CountryFlag code={country} />
                {getCountryName(country, locale)}
              </span>
            )}
            <ProfileTraits method={method} mainColors={mainColors} />
          </div>

          {bio && <p className="line-clamp-2 text-sm max-sm:hidden">{bio}</p>}
          <ProfileLinks links={links} className="mt-1 max-sm:hidden" />
        </div>
      </div>

      <div className="flex items-center gap-3 sm:flex-col sm:items-end">
        <Link
          href={profilePath(session.user.id)}
          className={cn(buttonVariants({ variant: 'outline' }), 'gap-2 pointer-coarse:h-11 max-sm:flex-1')}
        >
          {t('go-to-profile')}
          <ExternalGlyph className="size-4" />
        </Link>
        <EditStyleLink userId={session.user.id} />
        {isPreview && (
          <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium">
            <EyeGlyph className="size-4" aria-hidden />
            {t('preview')}
          </span>
        )}
      </div>
    </section>
  )
}
