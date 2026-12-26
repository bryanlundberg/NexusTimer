import { act, cleanup, render, screen } from '@testing-library/react'
import { DAILY_CLAIM_EVENTS } from '@nexustimer/contracts'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GLYPH_PATHS } from '@/entities/achievement/lib/glyph-paths'
import { ACHIEVEMENTS_CONFIG } from '@/entities/achievement/model/achievements'
import { resolveBadges } from '@/entities/achievement/model/resolve-badges'
import { AchievementMedal } from '@/entities/achievement/ui/AchievementMedal'
import { EventMedal } from '@/features/events/ui/EventMedal'
import { makeUser } from './fixtures/user'

vi.mock('next/dynamic', async () => {
  const { default: dynamic } = await import('next/dist/shared/lib/app-dynamic')
  return { default: dynamic }
})

const [event] = DAILY_CLAIM_EVENTS

const markup = (node: React.ReactNode) => render(node).container.innerHTML
const ringOf = (claimed: number) =>
  render(<EventMedal event={event} claimed={claimed} earned={false} />)
    .container.querySelector('path[stroke-dasharray]')
    ?.getAttribute('stroke-dasharray')

afterEach(cleanup)

describe('event medal', () => {
  it('hands out an achievement with its own color and glyph in every event', () => {
    for (const { badgeKey } of DAILY_CLAIM_EVENTS) {
      const achievement = ACHIEVEMENTS_CONFIG.find(({ id }) => id === badgeKey)

      expect(achievement).toMatchObject({ type: 'granted', color: expect.stringMatching(/^#/) })
      expect(GLYPH_PATHS[badgeKey]).toBeDefined()
    }
  })

  it('is the same medal the profile shows once it is earned', () => {
    const { families } = resolveBadges({ user: makeUser({ grantedAchievements: [event.badgeKey] }), cubes: [] })
    const family = families.find(({ id }) => id === event.badgeKey)!

    expect(markup(<EventMedal event={event} claimed={event.requiredClaims} earned />)).toBe(
      markup(<AchievementMedal {...family} progress={family.progress?.ratio} />)
    )
  })

  it('fills the ring one day at a time until it is earned', () => {
    expect(ringOf(0)).toBeUndefined()
    expect(ringOf(3)).toBe(`${3 / event.requiredClaims} 1`)
    expect(ringOf(event.requiredClaims)).toBe('1 1')
    expect(ringOf(event.requiredClaims + 1)).toBe('1 1')
  })
})

describe('lazy event medal', () => {
  const show = async () => {
    const { LazyEventMedal } = await import('@/features/events/ui/LazyEventMedal')
    await act(async () => {
      render(
        <button>
          <LazyEventMedal event={event} claimed={3} earned={false} />
          Winter 2026
        </button>
      )
      await import('@/features/events/ui/EventMedal').catch(() => null)
    })
    return screen.getByRole('button', { name: 'Winter 2026' })
  }

  beforeEach(() => vi.resetModules())
  afterEach(() => vi.doUnmock('@/features/events/ui/EventMedal'))

  it('draws the medal once it loads', async () => {
    expect((await show()).querySelector('svg')).toBeTruthy()
  })

  it('leaves the button working when the medal cannot be loaded', async () => {
    vi.doMock('@/features/events/ui/EventMedal', () => {
      throw new Error('offline')
    })

    expect((await show()).querySelector('svg')).toBeNull()
  })
})
