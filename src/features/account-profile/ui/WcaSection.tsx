'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useQueryState } from 'nuqs'
import { toast } from 'sonner'
import type { KeyedMutator } from 'swr'
import { Button } from '@/components/ui/button'
import { SpinnerGlyph } from '@/components/ui/glyph-icons'
import type { UserDocument } from '@/entities/user/model/user'
import { MenuSection } from '@/features/settings/ui/MenuSection'
import useAlert from '@/shared/model/useAlert'

interface WcaSectionProps {
  wcaId?: string
  mutate: KeyedMutator<UserDocument>
}

export function WcaSection({ wcaId, mutate }: WcaSectionProps) {
  const t = useTranslations('Index.AccountPage')
  const alert = useAlert()
  const [status, setStatus] = useQueryState('wca')
  const [isUnlinking, setIsUnlinking] = useState(false)

  useEffect(() => {
    if (!status) return

    switch (status) {
      case 'success':
        toast.success(t('wca-success'))
        mutate()
        break
      case 'no-id':
        toast.error(t('wca-no-id'))
        break
      case 'taken':
        toast.error(t('wca-taken'))
        break
      default:
        toast.error(t('wca-error'))
    }

    setStatus(null)
  }, [status])

  const unlink = async () => {
    const confirmed = await alert({
      title: t('wca-unlink-title'),
      subtitle: t('wca-unlink-description'),
      confirmText: t('wca-unlink-confirm'),
      cancelText: t('wca-cancel')
    })
    if (!confirmed) return

    setIsUnlinking(true)
    try {
      const response = await fetch('/api/v1/wca', { method: 'DELETE' })
      if (!response.ok) {
        toast.error(t('wca-error'))
        return
      }
      await mutate()
      toast.success(t('wca-unlink-success'))
    } catch (error) {
      console.error('Error unlinking WCA account:', error)
      toast.error(t('wca-error'))
    } finally {
      setIsUnlinking(false)
    }
  }

  return (
    <MenuSection id="wca" title="World Cube Association">
      <div className="flex min-h-16 items-center gap-3 px-4 py-2.5">
        <img src="/timer-logos/wca.svg" alt="" className="size-7 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-base tabular-nums">{wcaId ?? 'WCA ID'}</span>
        {wcaId ? (
          <Button
            variant="ghost"
            onClick={unlink}
            disabled={isUnlinking}
            aria-label={t('wca-unlink')}
            className="gap-2 pointer-coarse:h-11"
          >
            {isUnlinking && <SpinnerGlyph className="size-4 animate-spin" />}
            {t('wca-unlink-confirm')}
          </Button>
        ) : (
          <Button
            variant="outline"
            className="pointer-coarse:h-11"
            onClick={() => {
              window.location.href = '/api/v1/wca/authorize'
            }}
          >
            {t('wca-connect')}
          </Button>
        )}
      </div>
    </MenuSection>
  )
}
