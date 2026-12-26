import { ACCENT_VARS } from '@/entities/profile-style/lib/shades'
import { styleTokens } from '@/entities/profile-style/model/style-tokens'
import type { StyleColor, StylePlastic } from '@/entities/profile-style/model/types'
import { cn } from '@/shared/lib/utils'

interface ColorFaceProps {
  plastic: StylePlastic
  color: StyleColor
  className?: string
}

export function ColorFace({ plastic, color, className }: ColorFaceProps) {
  return (
    <span
      aria-hidden
      style={styleTokens(plastic, color)}
      className={cn('grid aspect-square grid-cols-2 gap-[7%] bg-(--st-body) p-[11%]', className)}
    >
      {ACCENT_VARS.map((accent) => (
        <span key={accent} style={{ backgroundColor: `var(${accent})` }} />
      ))}
    </span>
  )
}
