import { Link } from '@/shared/config/i18n/navigation'

interface Props {
  href: string
  label: string
  prompt?: string
}

export default function AuthFooterLink({ href, label, prompt }: Props) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 text-base">
      {prompt}
      <Link
        href={href}
        className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline active:opacity-70"
      >
        {label}
      </Link>
    </p>
  )
}
