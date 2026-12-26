import type { ReactNode } from 'react'
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import useSWR, { preload, SWRConfig } from 'swr'
import { afterEach, describe, expect, it } from 'vitest'
import { usePatchUser } from '@/entities/user/model/usePatchUser'
import type { UserDocument } from '@/entities/user/model/user'

const URL = '/api/v1/users/ana'
const before = { _id: 'user-1', name: 'Ana', username: 'ana', image: '', bio: 'before' } as UserDocument
const after = { ...before, bio: 'after' }

const wrapper = ({ children }: { children: ReactNode }) => (
  <SWRConfig value={{ dedupingInterval: 0 }}>{children}</SWRConfig>
)

afterEach(cleanup)

describe('usePatchUser', () => {
  it('keeps the change when the profile was asked for in advance before it', async () => {
    let onServer = before
    const ask = () => Promise.resolve(onServer)
    const openProfile = () => renderHook(() => useSWR<UserDocument>(URL, ask).data, { wrapper })

    const first = openProfile()
    await waitFor(() => expect(first.result.current).toEqual(before))
    await preload(URL, ask)
    first.unmount()

    const { result: patchUser } = renderHook(() => usePatchUser(before), { wrapper })
    onServer = after
    await act(async () => void (await patchUser.current({ bio: 'after' })))

    const second = openProfile()
    expect(second.result.current).toEqual(after)
    await act(() => new Promise<void>((resolve) => setTimeout(resolve, 60)))
    expect(second.result.current).toEqual(after)
  })
})
