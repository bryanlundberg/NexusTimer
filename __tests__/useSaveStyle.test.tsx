import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import useSWR, { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import type { UserDocument } from '@/entities/user/model/user'
import { useSaveStyle } from '@/features/profile-style-studio/model/useSaveStyle'

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const URL = '/api/v1/users/profile-style'
const texts = messages.Index.ProfileStyle
const style = { ...DEFAULT_STYLE, plastic: 'white' as const }
const styled = { style, months: 24 }
const account = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as UserDocument
const withPlus = { ...account, plus: { since: 1_798_156_800_000 } }

const request = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()
const answer = (status: number) => request.mockResolvedValue(new Response(null, { status }))
const draft = () => useProfileStyleStore.getState().saved['user-1']

function setup(user: UserDocument) {
  const cached = {
    '/api/v1/users/user-1': user,
    '/api/v1/users/ana': user,
    '/api/v1/users/other': { ...user, _id: 'other' }
  }
  const { result } = renderHook(
    () => ({
      ...useSaveStyle(user),
      byId: useSWR('/api/v1/users/user-1', null).data,
      byUsername: useSWR('/api/v1/users/ana', null).data,
      other: useSWR('/api/v1/users/other', null).data
    }),
    {
      wrapper: ({ children }) => (
        <NextIntlClientProvider locale="en" messages={messages}>
          <SWRConfig
            value={{ provider: () => new Map(Object.entries(cached).map(([key, data]) => [key, { data, _k: key }])) }}
          >
            {children}
          </SWRConfig>
        </NextIntlClientProvider>
      )
    }
  )
  return result
}

beforeEach(() => {
  useProfileStyleStore.setState({ saved: {} })
  vi.stubGlobal('fetch', request)
})
afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

describe('useSaveStyle', () => {
  it('sends only the style to the account and shows it at once in the own profile', async () => {
    answer(204)
    useProfileStyleStore.getState().save('user-1', styled)
    const result = setup(withPlus)

    let saved: boolean | undefined
    await act(async () => void (saved = await result.current.save(styled)))

    expect(saved).toBe(true)
    expect(request).toHaveBeenCalledWith(URL, expect.objectContaining({ method: 'PUT', body: JSON.stringify(style) }))
    await waitFor(() => expect(result.current.byId?.profileStyle).toEqual(style))
    expect(result.current.byUsername?.profileStyle).toEqual(style)
    expect(result.current.other?.profileStyle).toBeUndefined()
    expect(draft()).toBeUndefined()
    expect(toast.success).toHaveBeenCalledWith(texts.saved, { description: texts['saved-rankings'] })
    expect(result.current.isSaving).toBe(false)
  })

  it('keeps the style in the browser, and says so, for an account without Plus', async () => {
    const result = setup(account)

    await act(async () => void (await result.current.save(styled)))

    expect(request).not.toHaveBeenCalled()
    expect(draft()).toEqual(styled)
    expect(toast.success).toHaveBeenCalledWith(texts['saved-here'])
  })

  it('does the same when Plus ended while the editor was open', async () => {
    answer(403)
    const result = setup(withPlus)

    await act(async () => void (await result.current.save(styled)))

    expect(draft()).toEqual(styled)
    expect(toast.success).toHaveBeenCalledWith(texts['saved-here'])
  })

  it.each([
    ['the server fails', () => answer(500)],
    ['there is no connection', () => request.mockRejectedValue(new TypeError('offline'))]
  ])('stays in the editor with an error when %s', async (_, fail) => {
    fail()
    const result = setup(withPlus)

    let saved: boolean | undefined
    await act(async () => void (saved = await result.current.save(styled)))

    expect(saved).toBe(false)
    expect(toast.error).toHaveBeenCalledWith(texts['save-error'])
    expect(toast.success).not.toHaveBeenCalled()
    expect(result.current.byId?.profileStyle).toBeUndefined()
    expect(result.current.isSaving).toBe(false)
  })

  it('removes the style from the account and from the browser', async () => {
    answer(204)
    useProfileStyleStore.getState().save('user-1', styled)
    const result = setup({ ...withPlus, profileStyle: style })
    expect(result.current.canRemove).toBe(true)

    let removed: boolean | undefined
    await act(async () => void (removed = await result.current.remove()))

    expect(removed).toBe(true)
    expect(request).toHaveBeenCalledWith(URL, { method: 'DELETE' })
    await waitFor(() => expect(result.current.byId?.profileStyle).toBeUndefined())
    expect(draft()).toBeUndefined()
    expect(toast.success).toHaveBeenCalledWith(texts.removed, { description: texts['saved-rankings'] })
  })

  it('forgets the style of the browser, without talking about rankings, for an account without Plus', async () => {
    useProfileStyleStore.getState().save('user-1', styled)
    const result = setup(account)

    let removed: boolean | undefined
    await act(async () => void (removed = await result.current.remove()))

    expect(removed).toBe(true)
    expect(request).not.toHaveBeenCalled()
    expect(draft()).toBeUndefined()
    expect(result.current.canRemove).toBe(false)
    expect(toast.success).toHaveBeenCalledWith(texts.removed, { description: undefined })
  })

  it('keeps the style when removing it fails', async () => {
    answer(500)
    const result = setup({ ...withPlus, profileStyle: style })

    let removed: boolean | undefined
    await act(async () => void (removed = await result.current.remove()))

    expect(removed).toBe(false)
    expect(result.current.byId?.profileStyle).toEqual(style)
    expect(toast.error).toHaveBeenCalledWith(texts['save-error'])
  })
})
