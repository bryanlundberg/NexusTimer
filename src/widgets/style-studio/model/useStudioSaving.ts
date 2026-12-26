import { useEffect, useRef, useState } from 'react'
import { profilePath } from '@nexustimer/contracts'
import { accountStyle } from '@/entities/profile-style/lib/accountStyle'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import type { UserDocument } from '@/entities/user/model/user'
import { forgetPayment, isBackFromPaying } from '@/features/buy-plus/lib/polar'
import { useBuyPlus } from '@/features/buy-plus/model/useBuyPlus'
import { useSaveStyle } from '@/features/profile-style-studio/model/useSaveStyle'
import { useRouter } from '@/shared/config/i18n/navigation'
import { polarCheckoutUrl } from '@/shared/config/polar'

export function useStudioSaving(user: UserDocument, draft: StyledProfile) {
  const router = useRouter()
  const isOpen = useRef(true)
  const hasReturned = useRef(false)
  const [celebrated, setCelebrated] = useState<StyledProfile | null>(null)
  const { save, keep, remove: removeStyle, isSaving, canRemove } = useSaveStyle(user)
  const { buy, activate, stage } = useBuyPlus(user)

  useEffect(() => {
    isOpen.current = true
    return () => {
      isOpen.current = false
    }
  }, [])

  const showProfile = () => {
    if (isOpen.current) router.replace(profilePath(user._id, user.username))
  }

  const saveDraft = async () => {
    if (await save(draft)) showProfile()
  }

  const remove = async () => {
    if (await removeStyle()) showProfile()
  }

  const buyPlus = () => {
    const discard = keep(draft)
    if (!buy()) discard()
  }

  const finishPurchase = async () => {
    const plus = await activate()
    const bought = useProfileStyleStore.getState().saved[user._id]
    if (!plus || (bought && !(await save(bought, true)))) return
    const styled = accountStyle({ ...user, plus, profileStyle: bought?.style ?? user.profileStyle })
    if (!styled || !isOpen.current) return
    forgetPayment()
    router.prefetch(profilePath(user._id, user.username))
    setCelebrated(styled)
  }

  useEffect(() => {
    if (hasReturned.current || !isBackFromPaying()) return
    hasReturned.current = true
    void finishPurchase()
  }, [])

  const canSave = !!user.plus
  const canBuy = !!polarCheckoutUrl && !canSave

  return { saveDraft, buyPlus, remove, showProfile, celebrated, stage, isSaving, canRemove, canSave, canBuy }
}
