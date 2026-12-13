import { Link } from '@/shared/config/i18n/navigation'
import { BrandMark } from '@/widgets/sidebar/ui/brand-mark'

export default function BrandLink() {
  return (
    <Link
      href="/"
      aria-label="NexusTimer"
      className="flex shrink-0 items-center gap-2 md:[&>div]:size-10 md:[&_svg]:size-6"
    >
      <BrandMark />
      <span className="hidden min-[375px]:inline font-brand text-sm sm:text-base md:text-lg font-bold leading-tight tracking-tight text-foreground">
        NEXUSTIMER
      </span>
    </Link>
  )
}
