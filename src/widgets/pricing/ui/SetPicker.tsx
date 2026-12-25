import { useId } from 'react'
import { useTranslations } from 'next-intl'
import type { StyleSet } from '@/features/profile-style-studio/model/styleSets'
import { PRICING_SETS } from '../model/sampleProfile'
import { ColorFace } from './ColorFace'

interface SetPickerProps {
  selected: StyleSet
  onPick: (set: StyleSet, origin: Element) => void
}

export function SetPicker({ selected, onPick }: SetPickerProps) {
  const t = useTranslations('PricingPage')
  const group = useId()

  return (
    <fieldset className="surface surface-panel min-w-0 p-4 sm:w-54">
      <legend className="float-left mb-3.5 w-full text-[15px] font-medium text-pretty">{t('try')}</legend>
      <div className="clear-both grid grid-cols-6 gap-2.5 sm:grid-cols-3 sm:gap-3">
        {PRICING_SETS.map((set) => (
          <label
            key={set.id}
            title={set.label}
            className="relative block cursor-pointer outline-2 outline-offset-2 outline-transparent transition-transform duration-150 active:scale-95 has-checked:outline-foreground has-focus-visible:outline-4"
          >
            <input
              type="radio"
              name={group}
              value={set.id}
              checked={set.id === selected.id}
              onChange={(event) => onPick(set, event.currentTarget)}
              className="absolute inset-0 size-full cursor-pointer appearance-none outline-none"
            />
            <span className="sr-only">{set.label}</span>
            <ColorFace plastic={set.style.plastic} color={set.style.color} className="pointer-events-none" />
          </label>
        ))}
      </div>
    </fieldset>
  )
}
