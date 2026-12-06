import { isObjectId, type UserPageResponse } from '@nexustimer/contracts'
import { preload } from 'swr'
import { fetcher } from '@/shared/lib/fetcher'
import { fetchUser } from '@/entities/user/model/useUser'
import { userSharedSolvesKeyPrefix } from '@/entities/shared-solve/model/useUserSharedSolves'

const userUrl = (handle: string) => `/api/v1/users/${handle}`
const statsUrl = (id: string) => `/api/v1/users/${id}/stats`
const learnedUrl = (id: string) => `/api/v1/users/${id}/learned`

async function fetchPage(handle: string): Promise<UserPageResponse | null> {
  const res = await fetch(`${userUrl(handle)}/page`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`GET ${userUrl(handle)}/page failed (${res.status})`)
  return res.json()
}

function preloadParts(handle: string, page: UserPageResponse) {
  const id = page.profile._id
  if (id !== handle) preload(statsUrl(id), () => Promise.resolve(page.stats))
  preload(learnedUrl(id), () => Promise.resolve(page.learned))
  preload(userSharedSolvesKeyPrefix(id), () => Promise.resolve(page.sharedSolves))
}

export function preloadProfilePage(handle: string) {
  let page: Promise<UserPageResponse | null> | undefined
  const load = () =>
    (page ??= fetchPage(handle).then((found) => {
      if (found) preloadParts(handle, found)
      return found
    }))

  preload(userUrl(handle), () =>
    load()
      .then((found) => found?.profile ?? null)
      .catch(() => fetchUser(userUrl(handle)))
  )

  if (isObjectId(handle))
    preload(statsUrl(handle), () =>
      load()
        .then((found) => found?.stats ?? { stats: null })
        .catch(() => fetcher(statsUrl(handle)))
    )
}
