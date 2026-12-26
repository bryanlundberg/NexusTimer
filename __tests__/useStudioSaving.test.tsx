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

const mocks = vi.hoisted(() => ({ openCheckout: vi.fn(), closeCheckout: vi.fn(), replace: vi.fn() }))

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }))
vi.mock('@/features/buy-plus/lib/paddle', () => ({
  openCheckout: mocks.openCheckout,
  closeCheckout: mocks.closeCheckout
}))
vi.mock('@/shared/config/paddle', () => ({
  paddleConfig: { token: 'test_1', priceId: 'pri_plus', isSandbox: true }
}))
vi.mock('@/shared/config/i18n/navigation', () => ({ useRouter: () => ({ replace: mocks.replace }) }))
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

const buy = async (editor: { current: ReturnType<typeof useEditor> }, waitMs = 0) => {
  await act(async () => {
    void editor.current.buyPlus()
    await vi.advanceTimersByTimeAsync(waitMs)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', request)
  useProfileStyleStore.setState({ saved: {} })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('buying Plus in the editor', () => {
  it('waits for Plus, saves the style in the account and shows it in the profile', async () => {
    mocks.openCheckout.mockResolvedValue('paid')
    plusArrivesOnCheck(3)
    const { result } = setup()
    expect(result.current.canBuy).toBe(true)

    await buy(result, 3000)
    expect(result.current.stage).toBe('activating')
    expect(mocks.closeCheckout).not.toHaveBeenCalled()
    expect(kept()).toEqual(draft)

    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(mocks.openCheckout).toHaveBeenCalledWith({
      userId: 'user-1',
      email: 'ana@test.dev',
      locale: 'en',
      theme: 'dark'
    })
    expect(mocks.closeCheckout).toHaveBeenCalledTimes(1)
    expect(styleRequests()).toEqual([
      [STYLE_URL, expect.objectContaining({ method: 'PUT', body: JSON.stringify(style) })]
    ])
    expect(result.current.user).toMatchObject({ plus, profileStyle: style })
    expect(result.current.canBuy).toBe(false)
    expect(kept()).toBeUndefined()
    expect(toast.success).toHaveBeenCalledTimes(1)
    expect(toast.success).toHaveBeenCalledWith(texts.thanks, { description: texts['thanks-description'] })
    expect(mocks.replace).toHaveBeenCalledWith('/people/ana')
  })

  it('leaves everything as it was when the payment is closed', async () => {
    mocks.openCheckout.mockResolvedValue('closed')
    const { result } = setup()

    await buy(result)

    expect(request).not.toHaveBeenCalled()
    expect(kept()).toBeUndefined()
    expect(result.current.stage).toBe('idle')
    expect(result.current.canBuy).toBe(true)
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('gives back the style that was kept before when the payment is closed', async () => {
    const earlier = { style: DEFAULT_STYLE, months: 0 }
    useProfileStyleStore.getState().save('user-1', earlier)
    mocks.openCheckout.mockResolvedValue('closed')
    const { result } = setup()

    await buy(result)

    expect(kept()).toEqual(earlier)
  })

  it('says so when the payment cannot be opened', async () => {
    mocks.openCheckout.mockResolvedValue('failed')
    const { result } = setup()

    await buy(result)

    expect(toast.error).toHaveBeenCalledWith(texts.error)
    expect(kept()).toBeUndefined()
    expect(result.current.stage).toBe('idle')
  })

  it('never offers to pay again while a finished payment is on its way', async () => {
    mocks.openCheckout.mockResolvedValue('paid')
    plusArrivesOnCheck(Infinity)
    const { result } = setup()

    await buy(result, 120_000)

    expect(mocks.closeCheckout).toHaveBeenCalledTimes(1)
    expect(toast.info).toHaveBeenCalledWith(
      texts.pending,
      expect.objectContaining({ description: texts['pending-description'] })
    )
    expect(result.current.stage).toBe('activating')
    expect(kept()).toEqual(draft)
    expect(styleRequests()).toHaveLength(0)
    expect(mocks.replace).not.toHaveBeenCalled()
  })

  it('saves the style without moving someone who already left the editor', async () => {
    mocks.openCheckout.mockResolvedValue('paid')
    plusArrivesOnCheck(2)
    const editor = { current: {} as ReturnType<typeof useEditor> }
    function Editor() {
      editor.current = useEditor()
      return null
    }
    const { rerender } = render(<Editor />, { wrapper: App })

    await buy(editor)
    rerender(<></>)
    await act(() => vi.advanceTimersByTimeAsync(2000))

    expect(styleRequests()).toHaveLength(1)
    expect(mocks.replace).not.toHaveBeenCalled()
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
