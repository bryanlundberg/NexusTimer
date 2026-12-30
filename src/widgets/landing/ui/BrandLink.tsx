import { useContext } from 'react'
import { Link } from '@/shared/config/i18n/navigation'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'
import { LandingScrollContext, LandingScrollToTopContext } from '../model/landingScroll'

export default function BrandLink() {
  const container = useContext(LandingScrollContext)
  const scrollToTop = useContext(LandingScrollToTopContext)

  return (
    <Link
      href="/"
      aria-label="NexusTimer"
      onNavigate={(event) => {
        if (!container.current) return
        event.preventDefault()
        if (scrollToTop) scrollToTop()
        else container.current.scrollTo({ top: 0 })
      }}
      className="flex h-10 shrink-0 items-center gap-1.5 rounded-full px-1 min-[420px]:pr-2"
    >
      <BrandMark />
      <span className="hidden min-[420px]:inline font-brand text-sm sm:text-base font-bold leading-tight tracking-tight text-foreground">
        NEXUSTIMER
      </span>
    </Link>
  )
}
