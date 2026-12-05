'use client'
import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import type { ClientSession } from '@/shared/config/auth/auth-client'
import { useQueryState } from 'nuqs'
import { toast } from 'sonner'
import { Link } from '@/shared/config/i18n/navigation'
import { profilePath } from '@nexustimer/contracts'
import { EyeGlyph, ExternalGlyph, MailGlyph, CloseGlyph } from '@/components/ui/glyph-icons'
import { KeyedMutator } from 'swr'
import { Button, buttonVariants } from '@/components/ui/button'
import { AvatarUploader } from '@/features/update-user-avatar/ui/AvatarUploader'
import { EditNexiLink } from '@/features/avatar-builder/ui/EditNexiLink'
import { WcaBadge } from '@/shared/ui/wca-badge/WcaBadge'
import { CountryFlag } from '@/shared/ui/country-flag/CountryFlag'
import { getCountryName } from '@/shared/lib/getCountryName'
import { Layers } from '@/shared/types/enums'
import { ProfileTraits } from '@/entities/user/ui/ProfileTraits'
import { ProfileLinks } from '@/entities/user/ui/ProfileLinks'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog'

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
  mutate?: KeyedMutator<any>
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
  links,
  mutate
}: ProfileHeroProps) {
  const tAccount = useTranslations('Index.AccountPage')
  const locale = useLocale()
  const [wcaStatus, setWcaStatus] = useQueryState('wca')
  const [isUnlinking, setIsUnlinking] = useState(false)

  const handleUnlink = async () => {
    setIsUnlinking(true)
    try {
      const response = await fetch('/api/v1/wca', { method: 'DELETE' })
      if (!response.ok) {
        toast.error(tAccount('wca-error'))
        return
      }
      await mutate?.()
      toast.success(tAccount('wca-unlink-success'))
    } catch (error) {
      console.error('Error unlinking WCA account:', error)
      toast.error(tAccount('wca-error'))
    } finally {
      setIsUnlinking(false)
    }
  }

  useEffect(() => {
    if (!wcaStatus) return

    switch (wcaStatus) {
      case 'success':
        toast.success(tAccount('wca-success'))
        mutate?.()
        break
      case 'no-id':
        toast.error(tAccount('wca-no-id'))
        break
      case 'taken':
        toast.error(tAccount('wca-taken'))
        break
      default:
        toast.error(tAccount('wca-error'))
    }

    setWcaStatus(null)
  }, [wcaStatus])

  return (
    <section className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
      <div className="flex flex-col items-center gap-2">
        <AvatarUploader />
        <EditNexiLink />
      </div>

      <div className="flex flex-col items-center sm:items-start gap-2 min-w-0 flex-1">
        <div className="flex items-center gap-2 min-w-0 max-w-full">
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 min-w-0">
            <span className="truncate">{name || session.user?.name}</span>
            {wcaId && (
              <span className="flex items-center gap-1 shrink-0">
                <WcaBadge wcaId={wcaId} showCode />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      aria-label={tAccount('wca-unlink')}
                      className="text-muted-foreground hover:text-destructive transition-colors p-0.5"
                    >
                      <CloseGlyph className="size-3.5" />
                    </button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{tAccount('wca-unlink-title')}</AlertDialogTitle>
                      <AlertDialogDescription>{tAccount('wca-unlink-description')}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{tAccount('wca-cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleUnlink}
                        disabled={isUnlinking}
                        className={buttonVariants({ variant: 'destructive' })}
                      >
                        {tAccount('wca-unlink-confirm')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </span>
            )}
          </h1>
          {isPreview && (
            <span className="inline-flex h-5 shrink-0 items-center gap-1 bg-primary/15 px-1.5 text-[10px] font-bold uppercase tracking-wider text-primary animate-in fade-in zoom-in-95 duration-150">
              <EyeGlyph className="size-3" aria-hidden />
              {tAccount('preview')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-muted-foreground text-sm flex-wrap justify-center sm:justify-start">
          <span className="flex items-center gap-2 min-w-0">
            <MailGlyph className="size-3.5 shrink-0" />
            <span className="truncate">{session.user?.email}</span>
          </span>
          {country && (
            <>
              <span className="opacity-50">·</span>
              <span className="flex items-center gap-1.5 shrink-0">
                <CountryFlag code={country} />
                {getCountryName(country, locale)}
              </span>
            </>
          )}
        </div>

        <ProfileTraits method={method} mainColors={mainColors} className="justify-center sm:justify-start" />

        {bio && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{bio}</p>}

        <ProfileLinks links={links} className="mt-1 justify-center sm:justify-start" />

        <div className="flex items-center gap-2 mt-3">
          <Link href={profilePath(session.user.id)}>
            <Button variant="outline" size="sm" className="gap-2">
              {tAccount('go-to-profile')}
              <ExternalGlyph className="size-3.5" />
            </Button>
          </Link>

          {!wcaId && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => {
                window.location.href = '/api/v1/wca/authorize'
              }}
            >
              <img src="/timer-logos/wca.svg" alt="" className="size-4" />
              {tAccount('wca-connect')}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
