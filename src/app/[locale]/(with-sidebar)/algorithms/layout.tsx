import React from 'react'
import type { Metadata } from 'next'
import { localizedPageMetadata } from '@/shared/config/i18n/pageMetadata'
import { OG_IMAGES } from '@/shared/config/seo/open-graph'

export function generateMetadata(): Promise<Metadata> {
  return localizedPageMetadata('algorithms', '/algorithms', OG_IMAGES.algorithms)
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
