import { useTranslations } from 'next-intl'
import { STYLE_NAMES } from '@/entities/profile-style/model/types'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import type { StylePanelProps } from './panel-types'
import { StyleTile } from './StyleTile'

export function NamePanel({ user, style, onChange }: StylePanelProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {STYLE_NAMES.map((name) => (
        <StyleTile
          key={name}
          label={t(`names.${name}`)}
          profileStyle={style}
          selected={style.name === name}
          onSelect={() => onChange('name', name)}
          className="h-24 px-4"
        >
          <span className="flex max-w-full font-display text-2xl font-bold">
            <StyledName variant={name} className="truncate">
              {user.name}
            </StyledName>
          </span>
        </StyleTile>
      ))}
    </div>
  )
}
