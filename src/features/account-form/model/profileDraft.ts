import type { AccountInfoForm } from '@/features/account-form/model/types'

const drafts = new Map<string, AccountInfoForm>()

export const saveProfileDraft = (userId: string, values: AccountInfoForm) => {
  drafts.set(userId, structuredClone(values))
}

export const takeProfileDraft = (userId: string): AccountInfoForm | null => {
  const draft = drafts.get(userId) ?? null
  drafts.delete(userId)
  return draft
}
