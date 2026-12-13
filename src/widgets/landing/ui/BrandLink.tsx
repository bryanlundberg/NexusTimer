import { useContext } from 'react'
import { Link } from '@/shared/config/i18n/navigation'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'
import { LandingScrollContext } from '../model/landingScroll'

export default function BrandLink() {
  const container = useContext(LandingScrollContext)

  return (
    <Link
      href="/"
      aria-label="NexusTimer"
      onNavigate={(event) => {
        if (!container.current) return
        event.preventDefault()
        container.current.scrollTo({ top: 0 })
      }}
      className="lp-header-group flex h-[52px] shrink-0 items-center gap-2 px-2 min-[420px]:pr-4 [&>div]:size-9 [&_svg]:size-6"
    >
      <BrandMark />
      <span className="hidden min-[420px]:inline font-brand text-sm sm:text-base md:text-lg font-bold leading-tight tracking-tight text-foreground">
        NEXUSTIMER
      </span>
    </Link>
  )
}
