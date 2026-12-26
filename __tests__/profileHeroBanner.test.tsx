import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import messages from '../messages/en.json'
import { DEFAULT_STYLE } from '@/entities/profile-style/lib/normalizeStyle'
import type { ProfileStyle } from '@/entities/profile-style/model/types'
import type { UserDocument } from '@/entities/user/model/user'
import dayjs from '@/shared/lib/dayjs'
import { ProfileHeroBanner } from '@/widgets/people/ui/profile-hero-banner'

vi.mock('@/shared/model/useSession', () => ({ useSession: () => ({ data: null, status: 'unauthenticated' }) }))

const NAME = 'Rednaxela35775834 Von Hohenstaufen'

const hero = (style?: Partial<ProfileStyle>) => {
  const user = {
    _id: 'user-1',
    name: NAME,
    username: 'rednaxela',
    image: '',
    createdAt: '2026-03-01',
    ...(style && {
      plus: { since: dayjs().subtract(3, 'month').valueOf() },
      profileStyle: { ...DEFAULT_STYLE, ...style }
    })
  } as unknown as UserDocument

  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ProfileHeroBanner user={user} />
    </NextIntlClientProvider>
  )
  return screen.getByRole('heading', { level: 1 })
}

afterEach(cleanup)

describe('header of a profile', () => {
  it('keeps the emblem in the same line of text as the end of the name', () => {
    const heading = hero({ emblem: 'cube' })
    const emblem = within(heading).getByRole('img', { name: /^Plus for 3 months/ })

    expect(heading.textContent).toBe(NAME)
    expect(emblem.parentElement?.previousElementSibling?.textContent).toBe(NAME)
    expect(emblem.parentElement?.parentElement).toBe(heading)
  })

  it('leaves nothing after the name when the style has no emblem', () => {
    const heading = hero({ emblem: 'none' })

    expect(heading.textContent).toBe(NAME)
    expect(within(heading).queryByRole('img')).toBeNull()
  })

  it('writes the plain name for people without a style', () => {
    const heading = hero()

    expect(heading.innerHTML).toBe(NAME)
    expect(document.querySelector('[data-style-play]')).toBeNull()
  })
})

describe('movement in the header of a profile', () => {
  const getAnimations = vi.fn<() => Animation[]>(() => [])
  const playing = () => document.querySelector<HTMLElement>('[data-style-play]')!

  beforeEach(() => {
    getAnimations.mockReturnValue([])
    Object.assign(Element.prototype, { getAnimations })
  })

  it('moves the frame of the avatar and nothing else', () => {
    const heading = hero({ frame: 'shards', emblem: 'cube', name: 'foil' })

    expect(playing().querySelector('[data-style-frame]')).not.toBeNull()
    expect(playing().contains(heading)).toBe(false)
    expect(document.querySelector('[data-style-scope]')).toBeNull()
  })

  it('starts the frame again each time someone points at the avatar', () => {
    hero({ frame: 'shards' })
    const avatar = playing()
    const restart = vi.spyOn(avatar, 'removeAttribute')

    fireEvent.pointerEnter(avatar)
    fireEvent.pointerEnter(avatar)

    expect(restart).toHaveBeenCalledTimes(2)
    expect(avatar.hasAttribute('data-style-play')).toBe(true)
  })

  it('lets the frame finish before starting it again', () => {
    hero({ frame: 'shards' })
    const avatar = playing()
    const restart = vi.spyOn(avatar, 'removeAttribute')
    getAnimations.mockReturnValue([{} as Animation])

    fireEvent.pointerEnter(avatar)

    expect(restart).not.toHaveBeenCalled()
  })
})
