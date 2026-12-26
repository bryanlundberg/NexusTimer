import { useState } from 'react'
import type { Plus } from '@nexustimer/contracts'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import type { ProfileStyle, StyledProfile } from '@/entities/profile-style/model/types'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import { usePatchUser } from '@/entities/user/model/usePatchUser'
import type { UserDocument } from '@/entities/user/model/user'
import loader from '@/shared/lib/loader'

type Outcome = 'saved' | 'needs-plus' | 'failed'

const STYLE_URL = '/api/v1/users/profile-style'

const requestFor = (style: ProfileStyle | null): RequestInit =>
  style
    ? { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify(style) }
    : { method: 'DELETE' }

async function sendStyle(style: ProfileStyle | null): Promise<Outcome> {
  try {
    const response = await fetch(STYLE_URL, requestFor(style))
    if (response.ok) return 'saved'
    return response.status === 403 ? 'needs-plus' : 'failed'
  } catch {
    return 'failed'
  }
}

export function useSaveStyle(user: UserDocument) {
  const t = useTranslations('Index')
  const patchUser = usePatchUser(user)
  const hasDraft = useProfileStyleStore((state) => !!state.saved[user._id])
  const keepDraft = useProfileStyleStore((state) => state.save)
  const forgetDraft = useProfileStyleStore((state) => state.remove)
  const [isSaving, setIsSaving] = useState(false)

  const store = async (style: ProfileStyle | null, plus = user.plus): Promise<Outcome> => {
    if (!plus) return 'needs-plus'
    setIsSaving(true)
    loader.start()
    const outcome = await sendStyle(style)
    if (outcome === 'saved') await patchUser({ profileStyle: style ?? undefined })
    loader.stop()
    setIsSaving(false)
    return outcome
  }

  const keep = (styled: StyledProfile) => {
    const previous = useProfileStyleStore.getState().saved[user._id]
    keepDraft(user._id, styled)
    return () => (previous ? keepDraft(user._id, previous) : forgetDraft(user._id))
  }

  const save = async (styled: StyledProfile, purchased?: Plus) => {
    const outcome = await store(styled.style, purchased)
    if (outcome === 'failed') {
      toast.error(t('ProfileStyle.save-error'))
      return false
    }
    if (outcome === 'needs-plus') {
      keepDraft(user._id, styled)
      toast.success(t('ProfileStyle.saved-here'))
      return true
    }
    forgetDraft(user._id)
    if (purchased) toast.success(t('Plus.thanks'), { description: t('Plus.thanks-description') })
    else toast.success(t('ProfileStyle.saved'), { description: t('ProfileStyle.saved-rankings') })
    return true
  }

  const remove = async () => {
    const outcome = await store(null)
    if (outcome === 'failed') {
      toast.error(t('ProfileStyle.save-error'))
      return false
    }
    forgetDraft(user._id)
    toast.success(t('ProfileStyle.removed'), {
      description: outcome === 'saved' ? t('ProfileStyle.saved-rankings') : undefined
    })
    return true
  }

  return { save, keep, remove, isSaving, canRemove: !!user.profileStyle || hasDraft }
}
