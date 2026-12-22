import type { Metadata } from 'next'
import LandingFooter from '@/widgets/landing/ui/LandingFooter'
import FooterSlab from '@/widgets/landing/ui/FooterSlab'
import AboutContent from './AboutContent'
import { ABOUT } from './content'

export const metadata: Metadata = {
  title: ABOUT.metaTitle,
  description: ABOUT.metaDescription,
  alternates: {
    canonical: '/about-us'
  },
  openGraph: {
    title: ABOUT.metaTitle,
    description: ABOUT.metaDescription,
    url: '/about-us',
    type: 'article',
    images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: ABOUT.metaTitle }]
  },
  twitter: {
    card: 'summary_large_image',
    title: ABOUT.metaTitle,
    description: ABOUT.metaDescription,
    images: ['/opengraph-image.png']
  }
}

export default function AboutUsPage() {
  return (
    <>
      <AboutContent />
      <div className="lp-root">
        <FooterSlab>
          <LandingFooter />
        </FooterSlab>
      </div>
    </>
  )
}
