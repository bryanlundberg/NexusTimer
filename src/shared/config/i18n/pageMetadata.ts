import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { localizedAlternates } from '@/shared/config/i18n/alternates'
import { localizedPath } from '@/shared/config/i18n/locales'
import { OG_IMAGES, shareMetadata } from '@/shared/config/seo/open-graph'

export type SeoPage =
  'home' | 'timer' | 'leaderboards' | 'community' | 'trainer' | 'algorithms' | 'free-play' | 'pricing'

export async function localizedPathMetadata(path: string): Promise<Metadata> {
  return { alternates: localizedAlternates(await getLocale(), path) }
}

export async function noIndexPathMetadata(path: string): Promise<Metadata> {
  return { ...(await localizedPathMetadata(path)), robots: { index: false, follow: true } }
}

export async function localizedPageMetadata(
  page: SeoPage,
  path: string,
  image: string = OG_IMAGES.site
): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations({ locale, namespace: `Metadata.pages.${page}` })
  const title = `${t.has('meta-title') ? t('meta-title') : t('title')} - Nexus Timer`
  const description = t('description')

  return {
    title: { absolute: title },
    description,
    alternates: localizedAlternates(locale, path),
    ...shareMetadata({ title, description, url: localizedPath(locale, path), locale, image })
  }
}

export function englishPageMetadata(path: string, title: string, description: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...shareMetadata({ title, description, url: path, locale: 'en', image: OG_IMAGES.site })
  }
}
