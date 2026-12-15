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
import { FULL_F2L_TRAINER_METHOD } from '@nexustimer/contracts'

interface TrainerMethodSelectProps {
  value: string
  onChange: (slug: string) => void
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
}

export default function TrainerMethodSelect({ value, onChange, disabled, onOpenChange }: TrainerMethodSelectProps) {
  const t = useTranslations('Index.TrainerPage')
  const grouped = groupBy(ALGORITHM_SETS, (set) => set.puzzle)

  return (
    <Select value={value} onValueChange={onChange} disabled={disabled} onOpenChange={onOpenChange}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder={t('chooseMethod')} />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(grouped).map(([puzzle, sets]) => (
          <SelectGroup key={puzzle}>
            <SelectLabel>{puzzle}</SelectLabel>
            {puzzle === '3x3x3' && <SelectItem value={FULL_F2L_TRAINER_METHOD}>{t('fullF2l.title')}</SelectItem>}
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
