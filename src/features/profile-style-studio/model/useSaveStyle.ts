import { useState } from 'react'
import type { Plus } from '@nexustimer/contracts'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import type { ProfileStyle, StyledProfile } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { usePatchUser } from '@/entities/user/model/usePatchUser'
import type { UserDocument } from '@/entities/user/model/user'
import loader from '@/shared/lib/loader'

const STYLE_URL = '/api/v1/users/profile-style'

const requestFor = (style: ProfileStyle | null): RequestInit =>
  style
    ? { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(style) }
    : { method: 'DELETE' }

async function sendStyle(style: ProfileStyle | null) {
  try {
    return (await fetch(STYLE_URL, requestFor(style))).ok
  } catch {
    return false
  }
}

export function useSaveStyle(user: UserDocument) {
  const t = useTranslations('Index')
  const patchUser = usePatchUser(user)
  const keepDraft = useProfileStyleStore((state) => state.save)
  const forgetDraft = useProfileStyleStore((state) => state.remove)
  const [isSaving, setIsSaving] = useState(false)

  const store = async (style: ProfileStyle | null) => {
    setIsSaving(true)
    loader.start()
    const isStored = await sendStyle(style)
    if (isStored) {
      await patchUser({ profileStyle: style ?? undefined })
      forgetDraft(user._id)
    } else {
      toast.error(t('ProfileStyle.save-error'))
    }
    loader.stop()
    setIsSaving(false)
    return isStored
  }

  const keep = (styled: StyledProfile) => {
    const previous = useProfileStyleStore.getState().saved[user._id]
    keepDraft(user._id, styled)
    return () => (previous ? keepDraft(user._id, previous) : forgetDraft(user._id))
  }

  const save = async (styled: StyledProfile, purchased?: Plus) => {
    const isStored = await store(styled.style)
    if (isStored && purchased) toast.success(t('Plus.thanks'), { description: t('Plus.thanks-description') })
    else if (isStored) toast.success(t('ProfileStyle.saved'), { description: t('ProfileStyle.saved-rankings') })
    return isStored
  }

  const remove = async () => {
    const isStored = await store(null)
    if (isStored) toast.success(t('ProfileStyle.removed'), { description: t('ProfileStyle.saved-rankings') })
    return isStored
  }

  return { save, keep, remove, isSaving, canRemove: !!user.profileStyle }
}
