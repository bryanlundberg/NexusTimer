import { fireEvent, render, screen } from '@testing-library/react'
import { NextIntlClientProvider } from 'next-intl'
import messages from '../messages/en.json'
import { CategoryStatsCard } from '@/widgets/people/ui/category-stats-card'
import type { CategoryStats } from '@/entities/user-stats/model/types'

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener() {},
    removeEventListener() {}
  })) as never
})

const renderCard = (stats: Partial<CategoryStats>) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <CategoryStatsCard stats={{ category: '3x3', count: 84, best: null, bestAo5: null, ...stats } as CategoryStats} />
    </NextIntlClientProvider>
  )

describe('CategoryStatsCard', () => {
  it('opens the record details with the cube of each record', () => {
    renderCard({
      best: { time: 25290, cubeName: 'GAN 12', endTime: 1_700_000_000_000 },
      bestAo5: { time: 35310, cubeName: 'Tornado V3', endTime: 1_700_000_000_000 }
    } as Partial<CategoryStats>)

    expect(screen.queryByText('GAN 12')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /3x3/ }))

    expect(screen.getByRole('dialog', { name: '3x3' })).toBeTruthy()
    expect(screen.getByText('GAN 12')).toBeTruthy()
    expect(screen.getByText('Tornado V3')).toBeTruthy()
  })

  it('does not open anything without records', () => {
    renderCard({})

    const card = screen.getByRole('button', { name: /84 solves/ })
    expect((card as HTMLButtonElement).disabled).toBe(true)
  })
})
