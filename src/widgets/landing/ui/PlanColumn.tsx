import { CheckGlyph } from '@/components/ui/glyph-icons'
import { pillGhost, pillSolid } from '../lib/pill'
import FooterAnchor, { type FooterLink } from './FooterAnchor'

export default function PlanColumn({
  name,
  sub,
  value,
  unit,
  chips,
  action,
  primary = false
}: {
  name: string
  sub: string
  value: string
  unit?: string
  chips: string[]
  action: FooterLink
  primary?: boolean
}) {
  return (
    <div className="flex flex-col bg-background p-6 md:p-10 xl:p-12">
      <h3 className="text-2xl font-medium text-foreground">{name}</h3>
      <p className="text-base text-muted-foreground">{sub}</p>

      <p className="mt-6 flex flex-wrap items-baseline gap-2">
        <span className="font-[family-name:var(--font-space-grotesk)] text-4xl font-medium tracking-[-0.03em] text-foreground md:text-[clamp(2.5rem,4vw,3.5rem)] md:leading-tight">
          {value}
        </span>
        {unit ? <span className="text-sm text-muted-foreground">{unit}</span> : null}
      </p>

      <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
        {chips.map((chip) => (
          <li key={chip} className="flex items-center gap-2 text-base text-foreground">
            <CheckGlyph aria-hidden className="size-4 shrink-0 text-[var(--lp-clock-end)]" />
            {chip}
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-8">
        <FooterAnchor link={action} className={primary ? pillSolid : pillGhost} />
      </div>
    </div>
  )
}
