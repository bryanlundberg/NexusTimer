import { useTranslations } from 'next-intl'
import type { SceneAvatarRecipe } from '@nexustimer/contracts'
import { DETAIL_SLOTS, SLOT_OPTIONS, type BuilderTab } from '../model/avatarOptions'
import { BuilderSection } from './BuilderSection'
import { OptionGrid } from './OptionGrid'

interface BuilderTabPanelProps {
  tab: BuilderTab
  recipe: SceneAvatarRecipe
  onChange: <K extends keyof SceneAvatarRecipe>(slot: K, value: SceneAvatarRecipe[K]) => void
}

export function BuilderTabPanel({ tab, recipe, onChange }: BuilderTabPanelProps) {
  const t = useTranslations('Index.AvatarBuilder')

  if (tab === 'scene') {
    const scenes = SLOT_OPTIONS.scene.map((value) => ({ value, label: t(`scene.${value}`) }))
    return <OptionGrid slot="scene" recipe={recipe} options={scenes} onChange={onChange} />
  }

  if (tab === 'time') {
    const times = SLOT_OPTIONS.time.map((value) => ({ value, label: t(`time.${value}`) }))
    return <OptionGrid slot="time" recipe={recipe} options={times} onChange={onChange} />
  }

  const details = {
    orb: SLOT_OPTIONS.orb.map((value) => ({ value, label: t(`orb.${value}`) })),
    effect: SLOT_OPTIONS.effect.map((value) => ({ value, label: t(`effect.${value}`) })),
    turn: SLOT_OPTIONS.turn.map((value) => ({ value, label: t(`turn.${value}`) }))
  }
  return (
    <div className="flex flex-col gap-4">
      {DETAIL_SLOTS.map((slot) => (
        <BuilderSection key={slot} title={t(`sections.${slot}`)}>
          <OptionGrid slot={slot} recipe={recipe} options={details[slot]} onChange={onChange} />
        </BuilderSection>
      ))}
    </div>
  )
}
