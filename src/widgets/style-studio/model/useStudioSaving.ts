import { useEffect, useRef } from 'react'
import { profilePath } from '@nexustimer/contracts'
import type { StyledProfile } from '@/entities/profile-style/model/types'
import type { UserDocument } from '@/entities/user/model/user'
import { useBuyPlus } from '@/features/buy-plus/model/useBuyPlus'
import { useSaveStyle } from '@/features/profile-style-studio/model/useSaveStyle'
import { useRouter } from '@/shared/config/i18n/navigation'
import { paddleConfig } from '@/shared/config/paddle'

export function useStudioSaving(user: UserDocument, draft: StyledProfile) {
  const router = useRouter()
  const isOpen = useRef(true)
  const { save, keep, remove: removeStyle, isSaving, canRemove } = useSaveStyle(user)
  const { buy, stage } = useBuyPlus(user)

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

  const buyPlus = async () => {
    const discard = keep(draft)
    const purchase = await buy()
    if (purchase.status === 'active') {
      if (await save(draft, purchase.plus)) showProfile()
    } else if (purchase.status !== 'pending') {
      discard()
    }
  }

  const canSave = !!user.plus
  const canBuy = !!paddleConfig && !canSave

  return { saveDraft, buyPlus, remove, stage, isSaving, canRemove, canSave, canBuy }
}
