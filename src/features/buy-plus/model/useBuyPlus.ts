import { useEffect, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import { usePatchUser } from '@/entities/user/model/usePatchUser'
import type { UserDocument } from '@/entities/user/model/user'
import { useSession } from '@/shared/model/useSession'
import { openCheckout } from '../lib/polar'
import { waitForPlus } from '../lib/waitForPlus'

const PENDING_TOAST_MS = 12_000

export type BuyStage = 'idle' | 'paying' | 'activating'

export function useBuyPlus(user: UserDocument) {
  const t = useTranslations('Index.Plus')
  const locale = useLocale()
  const { resolvedTheme } = useTheme()
  const { data: session } = useSession()
  const patchUser = usePatchUser(user)
  const [stage, setStage] = useState<BuyStage>('idle')

  useEffect(() => {
    const allowAgain = () => {
      if (document.visibilityState === 'visible') setStage((current) => (current === 'paying' ? 'idle' : current))
    }
    window.addEventListener('pageshow', allowAgain)
    document.addEventListener('visibilitychange', allowAgain)
    return () => {
      window.removeEventListener('pageshow', allowAgain)
      document.removeEventListener('visibilitychange', allowAgain)
    }
  }, [])

  const buy = () => {
    const theme = resolvedTheme === 'light' ? 'light' : 'dark'
    const isLeaving = openCheckout({ userId: user._id, email: session?.user.email, locale, theme })
    if (isLeaving) setStage('paying')
    else toast.error(t('error'))
    return isLeaving
  }

  const activate = async () => {
    setStage('activating')
    const plus = await waitForPlus(user._id)
    if (!plus) {
      toast.info(t('pending'), { description: t('pending-description'), duration: PENDING_TOAST_MS })
      return null
    }
    await patchUser({ plus })
    setStage('idle')
    return plus
  }

  return { buy, activate, stage }
}
