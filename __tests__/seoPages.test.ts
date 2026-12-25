import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import sitemap from '@/app/sitemap'
import { createTranslator } from 'next-intl'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'
import { algorithmSetName } from '@/shared/lib/algorithmSetName'
import { locales } from '@/shared/config/i18n/locales'

const messagesDir = path.resolve(__dirname, '../messages')
const seoPages = ['home', 'timer', 'leaderboards', 'community', 'trainer', 'algorithms', 'free-play', 'pricing']
const BRAND = ' - Nexus Timer'

describe.each(readdirSync(messagesDir).filter((file) => file.endsWith('.json')))('seo page metadata (%s)', (file) => {
  const pages = JSON.parse(readFileSync(path.join(messagesDir, file), 'utf8')).Metadata?.pages

  it.each(seoPages)('has a title and a description that fits in search results for %s', (page) => {
    expect(pages?.[page]?.title).toBeTruthy()
    expect(pages?.[page]?.description).toBeTruthy()
    expect([...pages[page].description].length).toBeLessThanOrEqual(160)

    const title = (pages[page]['meta-title'] ?? pages[page].title) + BRAND
    expect([...title].length).toBeLessThanOrEqual(61)
  })
})

describe.each([...locales])('algorithm set metadata (%s)', (locale) => {
  const messages = JSON.parse(readFileSync(path.join(messagesDir, `${locale}.json`), 'utf8'))
  const t = createTranslator({ locale, messages, namespace: 'Metadata.algorithm-set' })
  const entries = ALGORITHM_SETS.map((set) => {
    const values = { name: algorithmSetName(set), count: set.algorithms.length }
    return { title: t('title', values) + BRAND, description: t('description', values) }
  })

  it('has a unique title for every set', () => {
    expect(new Set(entries.map((entry) => entry.title)).size).toBe(ALGORITHM_SETS.length)
  })

  it('fits in search results', () => {
    for (const { title, description } of entries) {
      expect([...title].length, title).toBeLessThanOrEqual(60)
      expect([...description].length, description).toBeLessThanOrEqual(160)
    }
  })
})

describe('algorithmSetName', () => {
  it.each([
    ['pll', 'PLL'],
    ['cll', '2x2 CLL'],
    ['parity-4x4', '4x4 Parity'],
    ['sq1-parity', 'Square-1 Parity'],
    ['megaminx-eo', 'Megaminx EO']
  ])('%s is %s', (slug, name) => {
    expect(algorithmSetName(ALGORITHM_SETS.find((set) => set.slug === slug)!)).toBe(name)
  })
})

describe('sitemap', () => {
  const entries = sitemap()
  const byUrl = (url: string) => entries.filter((entry) => entry.url === url)

  it('lists english-only pages once and without language alternates', () => {
    const privacy = byUrl('https://nexustimer.com/privacy-policy')

    expect(privacy).toHaveLength(1)
    expect(privacy[0].alternates).toBeUndefined()
    expect(entries.some((entry) => entry.url === 'https://nexustimer.com/es/privacy-policy')).toBe(false)
  })

  it('lists the prices in every locale and the refund policy only in english', () => {
    expect(entries.filter((entry) => entry.url.endsWith('/pricing'))).toHaveLength(locales.length)
    expect(entries.filter((entry) => entry.url.endsWith('/refund-policy'))).toHaveLength(1)
  })

  it('leaves out the tool pages that only show local data', () => {
    for (const path of ['/solves', '/stats', '/cubes', '/options', '/transfer-solves']) {
      expect(entries.some((entry) => new URL(entry.url).pathname.endsWith(path))).toBe(false)
    }
  })

  it('lists translated pages in every locale with hreflang alternates', () => {
    const trainerUrls = entries.filter((entry) => entry.url.endsWith('/algorithms/trainer'))

    expect(trainerUrls).toHaveLength(locales.length)
    expect(byUrl('https://nexustimer.com/es/algorithms/trainer')[0].alternates?.languages).toMatchObject({
      en: 'https://nexustimer.com/algorithms/trainer',
      es: 'https://nexustimer.com/es/algorithms/trainer',
      'x-default': 'https://nexustimer.com/algorithms/trainer'
    })
  })
})
