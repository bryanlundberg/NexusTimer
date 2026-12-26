import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import type { UserDocument } from '@/entities/user/model/user'
import { PlusCelebration } from '@/widgets/style-studio/ui/celebration/PlusCelebration'

const mocks = vi.hoisted(() => ({
  mount: vi.fn(),
  turn: vi.fn(),
  dispose: vi.fn(),
  prime: vi.fn(),
  play: vi.fn(),
  solved: { current: () => {} }
}))

vi.mock('@/widgets/style-studio/lib/mountLastTurnCube', () => ({ mountLastTurnCube: mocks.mount }))
vi.mock('@/widgets/style-studio/lib/burstStickers', () => ({ burstStickers: () => () => {} }))
vi.mock('@/widgets/style-studio/lib/celebrationSound', () => ({
  primeCelebrationSound: mocks.prime,
  playCelebration: mocks.play
}))

const texts = messages.Index.Plus
const user = { _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as UserDocument

const setup = async () => {
  const onClose = vi.fn()
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <PlusCelebration user={user} styled={{ style: DEFAULT_STYLE, months: 0 }} onClose={onClose} />
    </NextIntlClientProvider>
  )
  await act(() => vi.advanceTimersByTimeAsync(0))
  return onClose
}

const tapCube = () => fireEvent.click(screen.getByRole('button', { name: new RegExp(texts['last-turn']) }))

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  mocks.mount.mockImplementation(async (_canvas, onSolved: () => void) => {
    mocks.solved.current = onSolved
    return { turn: mocks.turn, dispose: mocks.dispose }
  })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('PlusCelebration', () => {
  it('opens with the last turn of the cube, with sound, and thanks the buyer', async () => {
    const onClose = await setup()
    expect(screen.queryByText(texts.thanks)).toBeNull()

    tapCube()
    tapCube()
    expect(mocks.prime).toHaveBeenCalledTimes(1)
    expect(mocks.turn).toHaveBeenCalledTimes(1)
    expect(mocks.play).not.toHaveBeenCalled()

    act(() => mocks.solved.current())
    expect(mocks.play).toHaveBeenCalledTimes(1)
    await act(() => vi.advanceTimersByTimeAsync(300))

    expect(screen.getByRole('dialog', { name: texts.thanks })).toBeDefined()
    expect(screen.getByText('Ana')).toBeDefined()
    expect(mocks.dispose).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: messages.Index.PeoplePage['user-card']['view-profile'] }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it.each([
    ['cannot draw the cube', async () => null],
    ['fails to load the cube', async () => Promise.reject(new Error('webgl'))]
  ])('still opens in a browser that %s', async (_case, mount) => {
    mocks.mount.mockImplementation(mount)
    await setup()

    tapCube()
    await act(() => vi.advanceTimersByTimeAsync(300))

    expect(screen.getByText(texts.thanks)).toBeDefined()
  })

  it('can be closed before opening it', async () => {
    const onClose = await setup()
    fireEvent.click(screen.getByRole('button', { name: messages.Index.Inputs.close }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
