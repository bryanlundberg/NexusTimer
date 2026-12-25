import { useSWRConfig } from 'swr'
import type { UserDocument } from './user'

export function usePatchUser({ _id, username }: Pick<UserDocument, '_id' | 'username'>) {
  const { mutate } = useSWRConfig()
  const urls = [_id, username].map((handle) => `/api/v1/users/${handle}`)

  return (changes: Partial<UserDocument>) =>
    mutate<UserDocument>(
      (key) => typeof key === 'string' && urls.includes(key),
      (cached) => cached && { ...cached, ...changes },
      { revalidate: false }
    )
}
