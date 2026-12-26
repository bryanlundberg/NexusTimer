import { readFileSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { createTranslator } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { generateMetadata as algorithms } from '@/app/[locale]/(with-sidebar)/algorithms/layout'
import { generateMetadata as algorithmSet } from '@/app/[locale]/(with-sidebar)/algorithms/[slug]/page'
import { generateMetadata as freePlay } from '@/app/[locale]/(with-sidebar)/(multiplayer)/layout'
import { generateMetadata as room } from '@/app/[locale]/(with-sidebar)/(multiplayer)/free-play/[roomId]/layout'
import { generateMetadata as timer } from '@/app/[locale]/(with-sidebar)/(core-timer)/app/layout'
import { generateMetadata as pricing } from '@/app/[locale]/pricing/page'
import { metadata as about } from '@/app/[locale]/about-us/page'
import { metadata as privacy } from '@/app/[locale]/(legal)/privacy-policy/page'

const request = vi.hoisted(() => ({ locale: 'en' }))

vi.mock('next-intl/server', () => ({
  getLocale: async () => request.locale,
  getTranslations: async ({ namespace }: { namespace: string }) => {
    const file = path.resolve(__dirname, `../messages/${request.locale}.json`)
    return createTranslator({
      locale: request.locale,
      messages: JSON.parse(readFileSync(file, 'utf8')),
      namespace: namespace as never
    })
  }
}))
vi.mock('@/app/[locale]/about-us/AboutContent', () => ({ default: () => null }))
vi.mock('@/widgets/landing/ui/LandingFooter', () => ({ default: () => null }))
vi.mock('@/features/algorithms-list/ui/AlgorithmsList', () => ({ AlgorithmsList: () => null }))

const pll = () => algorithmSet({ params: Promise.resolve({ slug: 'pll' }) })

const pages: [string, () => Promise<Metadata>][] = [
  ['/algorithms', algorithms],
  ['/algorithms/pll', pll],
  ['/free-play', freePlay],
  ['/app', timer],
  ['/pricing', pricing]
]

beforeEach(() => {
  request.locale = 'en'
})

describe('page metadata', () => {
  it.each(pages)('shares %s under its own url and title in every language', async (url, load) => {
    const english = await load()
    request.locale = 'es'
    const spanish = await load()

    expect(english.openGraph).toMatchObject({ url, description: english.description })
    expect(spanish.openGraph).toMatchObject({ url: `/es${url}`, description: spanish.description })
    expect(spanish.alternates?.canonical).toBe(`/es${url}`)
    expect(english.title).toEqual({ absolute: english.openGraph?.title })
    expect(spanish.title).not.toEqual(english.title)
    expect(spanish.description).not.toBe(english.description)
  })

  it('names the set and its cases', async () => {
    expect((await pll()).title).toEqual({ absolute: 'PLL Algorithms: 21 Cases - Nexus Timer' })
  })

  it('keeps rooms out of search', async () => {
    expect((await room()).robots).toEqual({ index: false, follow: false })
  })

  it('gives legal pages their own share url', () => {
    expect(privacy.openGraph).toMatchObject({ url: '/privacy-policy', title: 'Privacy Policy - Nexus Timer' })
  })

  it('gives the about page its own twitter card', () => {
    expect(about.twitter).toMatchObject({ title: about.title, description: about.description })
  })
})
