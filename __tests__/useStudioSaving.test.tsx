import type { ReactNode } from 'react'
import { act, cleanup, render, renderHook } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { toast } from 'sonner'
import useSWR, { SWRConfig } from 'swr'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { useProfileStyleStore } from '@/entities/profile-style/model/useProfileStyleStore'
import type { UserDocument } from '@/entities/user/model/user'
import { useStudioSaving } from '@/widgets/style-studio/model/useStudioSaving'

const mocks = vi.hoisted(() => ({ openCheckout: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }))

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }))
vi.mock('@/features/buy-plus/lib/polar', async (original) => ({
  ...(await original<object>()),
  openCheckout: mocks.openCheckout
}))
vi.mock('@/shared/config/polar', () => ({ polarCheckoutUrl: 'https://buy.polar.sh/polar_cl_1' }))
vi.mock('@/shared/config/i18n/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace, prefetch: mocks.prefetch })
}))
vi.mock('@/shared/model/useSession', () => ({
  useSession: () => ({ data: { user: { id: 'user-1', email: 'ana@test.dev' } } })
}))

const PROFILE_URL = '/api/v1/users/user-1'
const STYLE_URL = '/api/v1/users/profile-style'
const texts = messages.Index.Plus
const plus = { since: 1_798_156_800_000 }
const style = { ...DEFAULT_STYLE, plastic: 'white' as const }
const draft = { style, months: 0 }
const account = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as UserDocument

const request = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>()
const styleRequests = () => request.mock.calls.filter(([url]) => url === STYLE_URL)
const kept = () => useProfileStyleStore.getState().saved['user-1']

function plusArrivesOnCheck(number: number) {
  let checks = 0
  request.mockImplementation(async (url) => {
    if (url === STYLE_URL) return new Response(null, { status: 204 })
    checks += 1
    return Response.json(checks >= number ? { ...account, plus } : account)
  })
}

const provider = () => new Map([[PROFILE_URL, { data: account, _k: PROFILE_URL }]])

function App({ children }: { children?: ReactNode }) {
  return (
    <NextIntlClientProvider locale="en" messages={messages}>
      <SWRConfig value={{ provider }}>{children}</SWRConfig>
    </NextIntlClientProvider>
  )
}

function useEditor() {
  const user = useSWR<UserDocument>(PROFILE_URL, null).data ?? account
  return { user, ...useStudioSaving(user, draft) }
}

const setup = () => renderHook(useEditor, { wrapper: App })

const comeBack = () => {
  useProfileStyleStore.getState().save('user-1', draft)
  window.history.replaceState(null, '', '/account/style?checkout=paid')
}

const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', request)
  useProfileStyleStore.setState({ saved: {} })
  window.history.replaceState(null, '', '/account/style')
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('leaving to pay', () => {
  it('goes to the payment of this account and keeps the design for later', () => {
    mocks.openCheckout.mockReturnValue(true)
    const { result } = setup()
    expect(result.current.canBuy).toBe(true)

    act(() => result.current.buyPlus())

    expect(mocks.openCheckout).toHaveBeenCalledWith({
      userId: 'user-1',
      email: 'ana@test.dev',
      locale: 'en',
      theme: 'dark'
    })
    expect(kept()).toEqual(draft)
    expect(result.current.stage).toBe('paying')
    expect(request).not.toHaveBeenCalled()
  })

  it('says so when the payment cannot be opened and leaves everything as it was', () => {
    const earlier = { style: DEFAULT_STYLE, months: 0 }
    useProfileStyleStore.getState().save('user-1', earlier)
    mocks.openCheckout.mockReturnValue(false)
    const { result } = setup()

    act(() => result.current.buyPlus())

    expect(toast.error).toHaveBeenCalledWith(texts.error)
    expect(kept()).toEqual(earlier)
    expect(result.current.stage).toBe('idle')
  })

  it('can be tried again after coming back without paying', () => {
    mocks.openCheckout.mockReturnValue(true)
    const { result } = setup()
    act(() => result.current.buyPlus())

    act(() => void window.dispatchEvent(new Event('pageshow')))

    expect(result.current.stage).toBe('idle')
    expect(result.current.canBuy).toBe(true)
    expect(kept()).toEqual(draft)
  })
})

describe('coming back from paying', () => {
  it('waits for Plus, saves the design in the account and celebrates it before the profile', async () => {
    comeBack()
    plusArrivesOnCheck(3)
    const { result } = setup()

    await wait(3000)
    expect(result.current.stage).toBe('activating')
    expect(kept()).toEqual(draft)

    await wait(1000)

    expect(styleRequests()).toEqual([
      [STYLE_URL, expect.objectContaining({ method: 'PUT', body: JSON.stringify(style) })]
    ])
    expect(result.current.user).toMatchObject({ plus, profileStyle: style })
    expect(result.current.canBuy).toBe(false)
    expect(kept()).toBeUndefined()
    expect(toast.success).not.toHaveBeenCalled()
    expect(result.current.celebrated).toMatchObject({ style })
    expect(window.location.search).toBe('')
    expect(mocks.replace).not.toHaveBeenCalled()

    act(() => result.current.showProfile())
    expect(mocks.replace).toHaveBeenCalledWith('/people/ana')
  })

  it('does not celebrate a design that could not be saved', async () => {
    comeBack()
    request.mockImplementation(async (url) =>
      url === STYLE_URL ? new Response(null, { status: 500 }) : Response.json({ ...account, plus })
    )
    const { result } = setup()

    await wait(1000)

    expect(toast.error).toHaveBeenCalledWith(messages.Index.ProfileStyle['save-error'])
    expect(result.current.celebrated).toBeNull()
    expect(kept()).toEqual(draft)
  })

  it('celebrates the design already in the account when none was kept in this browser', async () => {
    window.history.replaceState(null, '', '/account/style?checkout=paid')
    request.mockImplementation(async () => Response.json({ ...account, plus }))
    const { result } = renderHook(() => useStudioSaving({ ...account, profileStyle: style }, draft), { wrapper: App })

    await wait(1000)

    expect(styleRequests()).toHaveLength(0)
    expect(result.current.celebrated).toMatchObject({ style })
  })

  it('never offers to pay again while a finished payment is on its way', async () => {
    comeBack()
    plusArrivesOnCheck(Infinity)
    const { result } = setup()

    await wait(120_000)

    expect(toast.info).toHaveBeenCalledWith(
      texts.pending,
      expect.objectContaining({ description: texts['pending-description'] })
    )
    expect(result.current.stage).toBe('activating')
    expect(kept()).toEqual(draft)
    expect(styleRequests()).toHaveLength(0)
    expect(mocks.replace).not.toHaveBeenCalled()
  })

  it('saves the design without moving someone who already left the editor', async () => {
    comeBack()
    plusArrivesOnCheck(2)
    function Editor() {
      useEditor()
      return null
    }
    const { rerender } = render(<Editor />, { wrapper: App })

    await wait(0)
    rerender(<></>)
    await wait(2000)

    expect(styleRequests()).toHaveLength(1)
    expect(mocks.replace).not.toHaveBeenCalled()
  })

  it('does nothing in a normal visit', async () => {
    setup()

    await wait(5000)

    expect(request).not.toHaveBeenCalled()
  })
})

describe('removing the style in the editor', () => {
  const remove = async (status: number) => {
    request.mockResolvedValue(new Response(null, { status }))
    const { result } = renderHook(() => useStudioSaving({ ...account, plus, profileStyle: style }, draft), {
      wrapper: App
    })
    await act(() => result.current.remove())
  }

  it('shows the profile, already without it', async () => {
    await remove(204)

    expect(styleRequests()).toEqual([[STYLE_URL, { method: 'DELETE' }]])
    expect(mocks.replace).toHaveBeenCalledWith('/people/ana')
  })

  it('stays in the editor when it could not be removed', async () => {
    await remove(500)

    expect(toast.error).toHaveBeenCalledWith(messages.Index.ProfileStyle['save-error'])
    expect(mocks.replace).not.toHaveBeenCalled()
  })
})
