import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import type { ProfileStyle } from '@/entities/profile-style/model/types'
import { EffectStage } from '@/entities/profile-style/ui/EffectStage'
import { NameplateBackdrop } from '@/entities/profile-style/ui/NameplateBackdrop'
import { PlateBackdrop } from '@/entities/profile-style/ui/PlateBackdrop'
import { ProfileCardSurface } from '@/entities/profile-style/ui/ProfileCardSurface'
import { UserHoverCard } from '@/features/leaderboards-table/ui/UserHoverCard'
import { StyleTile } from '@/features/profile-style-studio/ui/StyleTile'

const animate = vi.fn<(keyframes: Keyframe[], options: KeyframeAnimationOptions) => Animation>()
let finish: (() => void)[] = []
let reducedMotion = false
let cardWidth = 240

const shiny = (over: Partial<ProfileStyle> = {}): ProfileStyle => ({
  ...DEFAULT_STYLE,
  finish: 'gloss',
  effect: 'shine',
  ...over
})

const card = (over?: Partial<ProfileStyle>) =>
  render(<ProfileCardSurface profileStyle={shiny(over)} seed="user-1" />).container.querySelector('article')!

const tile = () => {
  render(
    <StyleTile label="Gold" profileStyle={shiny()} selected={false} onSelect={() => {}}>
      <PlateBackdrop plate="mosaic" seed="user-1" />
      <EffectStage />
    </StyleTile>
  )
  return screen.getByRole('button', { name: 'Gold' })
}

beforeEach(() => {
  finish = []
  reducedMotion = false
  cardWidth = 240
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => cardWidth)
  animate.mockReset()
  animate.mockImplementation(() => {
    const finished = new Promise<void>((resolve) => finish.push(resolve))
    return { finished, cancel: () => {}, pause: () => {} } as unknown as Animation
  })
  Object.assign(Element.prototype, { animate, getAnimations: () => [] })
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

describe('animation of a style', () => {
  it('waits for the pointer, then plays once and does not loop', () => {
    const surface = card()
    expect(animate).not.toHaveBeenCalled()

    fireEvent.pointerEnter(surface)

    expect(animate).toHaveBeenCalledTimes(1)
    expect(animate.mock.calls[0][1].iterations ?? 1).toBe(1)
  })

  it('also shines over a finish without a light of its own', () => {
    fireEvent.pointerEnter(card({ finish: 'matte' }))
    expect(animate).toHaveBeenCalledTimes(1)
  })

  it('does nothing when the style has no animation', () => {
    fireEvent.pointerEnter(card({ effect: 'none' }))
    expect(animate).not.toHaveBeenCalled()
  })

  it('does nothing on a card that is not on screen', () => {
    cardWidth = 0
    fireEvent.pointerEnter(card({ effect: 'chase' }))
    expect(animate).not.toHaveBeenCalled()
  })

  it('ignores where the pointer goes inside the card', () => {
    const surface = card()
    fireEvent.pointerEnter(surface)
    const drawn = surface.outerHTML
    fireEvent.pointerMove(surface, { clientX: 20 })
    fireEvent.pointerMove(surface, { clientX: 180 })

    expect(animate).toHaveBeenCalledTimes(1)
    expect(surface.outerHTML).toBe(drawn)
  })

  it('finishes a pass before another hover can start one', async () => {
    const surface = card()
    fireEvent.pointerEnter(surface)
    fireEvent.pointerLeave(surface)
    fireEvent.pointerEnter(surface)
    expect(animate).toHaveBeenCalledTimes(1)

    finish.forEach((end) => end())
    await vi.waitFor(() => {
      fireEvent.pointerEnter(surface)
      expect(animate).toHaveBeenCalledTimes(2)
    })
  })

  it('stays still with reduced motion', () => {
    const surface = card()
    reducedMotion = true
    fireEvent.pointerEnter(surface, { pointerType: 'mouse' })
    expect(animate).not.toHaveBeenCalled()
  })

  it('plays on a tap even when the phone does not say it was a finger', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query === '(hover: none)' }))
    fireEvent.click(tile())
    expect(animate).toHaveBeenCalledTimes(1)
  })

  it('leaves a mouse click alone', () => {
    fireEvent.click(tile())
    expect(animate).not.toHaveBeenCalled()
  })

  it('never plays on a leaderboard row', () => {
    const row = render(<NameplateBackdrop profileStyle={shiny()} seed="user-1" />).container
    fireEvent.pointerEnter(row.firstElementChild!)
    expect(animate).not.toHaveBeenCalled()
  })

  it('plays once on the card that opens over a leaderboard name', async () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <UserHoverCard
          user={{ _id: 'user-1', name: 'Ana', username: 'ana', image: '' } as never}
          styled={{ style: shiny(), months: 3 }}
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
