import { useSession } from '@/shared/model/useSession'

export interface MoreUser {
  id: string
  name: string
  email: string
  avatar: string
}

export function useMoreUser(): { user: MoreUser | null; isLoading: boolean } {
  const { data: session, status } = useSession()
  const account = session?.user

  return {
    isLoading: status === 'loading',
    user: account
      ? { id: account.id, name: account.name || 'Guest', email: account.email || '', avatar: account.image || '' }
      : null
  }
}
