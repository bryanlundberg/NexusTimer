import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import { STYLE_FINISHES, type StyleFinish } from '@/entities/profile-style/model/types'
import { NameplateBackdrop } from '@/entities/profile-style/ui/NameplateBackdrop'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'
import { ProfileHeroSurface } from '@/entities/profile-style/ui/ProfileHeroSurface'
import { UserHoverCard } from '@/features/leaderboards-table/ui/UserHoverCard'

const animate = vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => void>()
let crossing: Animation[] = []
let reducedMotion = false

const styleWith = (finish: StyleFinish) => ({ ...DEFAULT_STYLE, finish })

const card = (finish: StyleFinish) =>
  render(<ProfileCardSurface profileStyle={styleWith(finish)} seed="user-1" />).container.querySelector('article')!

beforeEach(() => {
  crossing = []
  reducedMotion = false
  animate.mockImplementation(() => void crossing.push({} as Animation))
  Object.assign(Element.prototype, { animate, getAnimations: () => crossing })
  vi.stubGlobal('matchMedia', () => ({ matches: reducedMotion }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  )
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('light of the finish', () => {
  it('waits for the pointer, then crosses once and does not loop', () => {
    const surface = card('gloss')
    expect(animate).not.toHaveBeenCalled()

    fireEvent.pointerEnter(surface)

    expect(animate).toHaveBeenCalledTimes(1)
    expect(animate.mock.calls[0][1].iterations ?? 1).toBe(1)
  })

  it('belongs only to the finishes that shine', () => {
    const shining = STYLE_FINISHES.filter((finish) => {
      animate.mockClear()
      crossing = []
      fireEvent.pointerEnter(card(finish))
      return animate.mock.calls.length > 0
    })

    expect(shining).toEqual(['gloss', 'uv'])
  })

  it('ignores where the pointer goes inside the card', () => {
    const surface = card('uv')
    fireEvent.pointerEnter(surface)
    const drawn = surface.outerHTML
    fireEvent.pointerMove(surface, { clientX: 20 })
    fireEvent.pointerMove(surface, { clientX: 180 })

    expect(animate).toHaveBeenCalledTimes(1)
    expect(surface.outerHTML).toBe(drawn)
  })

  it('finishes a pass before another hover can start one', () => {
    const surface = card('gloss')
    fireEvent.pointerEnter(surface)
    fireEvent.pointerLeave(surface)
    fireEvent.pointerEnter(surface)
    expect(animate).toHaveBeenCalledTimes(1)

    crossing = []
    fireEvent.pointerLeave(surface)
    fireEvent.pointerEnter(surface)
    expect(animate).toHaveBeenCalledTimes(2)
  })

  it('stays still on touch and with reduced motion', () => {
    const surface = card('gloss')
    fireEvent.pointerEnter(surface, { pointerType: 'touch' })
    reducedMotion = true
    fireEvent.pointerEnter(surface, { pointerType: 'mouse' })

    expect(animate).not.toHaveBeenCalled()
  })

  it('crosses the profile cover on hover and never a leaderboard row', () => {
    const cover = render(
      <ProfileHeroSurface profileStyle={styleWith('uv')} seed="user-1">
        Ana
      </ProfileHeroSurface>
    ).container.firstElementChild!
    const row = render(<NameplateBackdrop profileStyle={styleWith('uv')} seed="user-1" />).container

    fireEvent.pointerEnter(row.querySelector('[data-style-light]')!)
    expect(animate).not.toHaveBeenCalled()

    fireEvent.pointerEnter(cover)
    expect(animate).toHaveBeenCalledTimes(1)
  })

  it('crosses once on the card that opens over a leaderboard name', async () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <UserHoverCard
          user={{ _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as never}
          styled={{ style: styleWith('gloss'), months: 3 }}
        >
          <a href="#ana">Open</a>
        </UserHoverCard>
      </NextIntlClientProvider>
    )
    expect(animate).not.toHaveBeenCalled()

    fireEvent.focus(screen.getByRole('link', { name: 'Open' }))

    await vi.waitFor(() => expect(animate).toHaveBeenCalledTimes(1))
  })
})
