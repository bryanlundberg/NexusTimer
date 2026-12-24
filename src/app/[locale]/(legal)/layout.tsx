import { Link } from '@/shared/config/i18n/navigation'
import { ArrowLeftGlyph } from '@/components/ui/glyph-icons'
import LandingFooter from '@/widgets/landing/ui/LandingFooter'
import FooterSlab from '@/widgets/landing/ui/FooterSlab'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="lp-root min-h-dvh bg-background text-foreground">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center gap-2">
            <BrandMark />
            <span className="font-brand text-base leading-tight font-bold tracking-tight">
              <span className="text-foreground">NEXUSTIMER</span>
              <span className="text-muted-foreground">.COM</span>
            </span>
          </Link>
          <Link
            href="/"
            className="group inline-flex min-h-11 items-center gap-2 text-base underline-offset-4 hover:underline active:opacity-70"
          >
            <ArrowLeftGlyph className="size-4 transition-transform group-hover:-translate-x-0.5" />
            Back to home
          </Link>
        </header>

        <main className="px-6 pb-24">{children}</main>
      </div>

      <div className="lp-root">
        <FooterSlab>
          <LandingFooter />
        </FooterSlab>
      </div>
    </>
  )
}
