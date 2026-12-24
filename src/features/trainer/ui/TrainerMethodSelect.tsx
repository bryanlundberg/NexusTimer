'use client'

import { groupBy } from 'es-toolkit'
import { useTranslations } from 'next-intl'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { ALGORITHM_SETS } from '@/shared/const/algorithms-sets'

interface TrainerMethodSelectProps {
  value: string
  onChange: (slug: string) => void
  releaseFocus?: boolean
}

export default function TrainerMethodSelect({ value, onChange, releaseFocus }: TrainerMethodSelectProps) {
  const t = useTranslations('Index.TrainerPage')
  const grouped = groupBy(ALGORITHM_SETS, (set) => set.puzzle)

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t('chooseMethod')} />
      </SelectTrigger>
      <SelectContent onCloseAutoFocus={releaseFocus ? (e) => e.preventDefault() : undefined}>
        {Object.entries(grouped).map(([puzzle, sets]) => (
          <SelectGroup key={puzzle}>
            <SelectLabel>{puzzle}</SelectLabel>
            {sets.map((set) => (
              <SelectItem key={set.slug} value={set.slug}>
                <span className="font-medium">{set.title}</span>
                <span className="text-muted-foreground text-xs ml-2">
                  {t('algsSuffix', { count: set.algorithms.length })}
                </span>
              </SelectItem>
            ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  )
}
