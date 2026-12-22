import React from 'react'
import { Metadata } from 'next'
import { localizedPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { OG_IMAGES } from '@/shared/config/seo/open-graph'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('free-play', '/free-play', OG_IMAGES.multiplayer)
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
