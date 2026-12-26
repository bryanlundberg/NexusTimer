import { useTranslations } from 'next-intl'
import { STYLE_NAMES } from '@/entities/profile-style/model/types'
import { StyledName } from '@/entities/profile-style/ui/StyledName'
import type { PartsProps } from './parts-types'
import { PartsTray } from './PartsTray'

export const NAME_EFFECTS = STYLE_NAMES.filter((name) => name !== 'plain')

export function NameParts({ profileStyle }: PartsProps) {
  const t = useTranslations('Index.ProfileStyle')

  return (
    <PartsTray
      profileStyle={profileStyle}
      className="flex flex-wrap items-center gap-x-9 gap-y-4 px-5 py-6 text-2xl font-bold sm:px-7 sm:text-3xl"
    >
      {NAME_EFFECTS.map((name) => (
        <StyledName key={name} variant={name}>
          {t(`names.${name}`)}
        </StyledName>
      ))}
    </PartsTray>
  )
}
