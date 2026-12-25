import { useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useTheme } from 'next-themes'
import { toast } from 'sonner'
import { usePatchUser } from '@/entities/user/model/usePatchUser'
import type { UserDocument } from '@/entities/user/model/user'
import { useSession } from '@/shared/model/useSession'
import { purchasePlus } from '../lib/purchasePlus'

const PENDING_TOAST_MS = 12_000

export type BuyStage = 'idle' | 'paying' | 'activating'

export function useBuyPlus(user: UserDocument) {
  const t = useTranslations('Index.Plus')
  const locale = useLocale()
  const { resolvedTheme } = useTheme()
  const { data: session } = useSession()
  const patchUser = usePatchUser(user)
  const [stage, setStage] = useState<BuyStage>('idle')

  const buy = async () => {
    setStage('paying')
    const purchase = await purchasePlus(
      { userId: user._id, email: session?.user.email, locale, theme: resolvedTheme === 'light' ? 'light' : 'dark' },
      () => setStage('activating')
    )

    if (purchase.status === 'pending') {
      toast.info(t('pending'), { description: t('pending-description'), duration: PENDING_TOAST_MS })
      return purchase
    }
    if (purchase.status === 'active') await patchUser({ plus: purchase.plus })
    if (purchase.status === 'failed') toast.error(t('error'))
    setStage('idle')
    return purchase
  }

  return { buy, stage }
}
