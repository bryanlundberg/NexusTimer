import type { StyledProfile } from '@/entities/profile-style/model/types'
import type { StudioTab } from '../model/useStyleStudio'
import type { StudioUser, StylePanelProps } from './panel-types'
import { ColorPanel } from './ColorPanel'
import { EffectPanel } from './EffectPanel'
import { EmblemPanel } from './EmblemPanel'
import { FinishPanel } from './FinishPanel'
import { FramePanel } from './FramePanel'
import { NamePanel } from './NamePanel'
import { PlatePanel } from './PlatePanel'
import { SetsPanel } from './SetsPanel'

interface StudioPanelProps {
  tab: StudioTab
  user: StudioUser
  draft: StyledProfile
  onChange: StylePanelProps['onChange']
  onPickSet: (style: StyledProfile['style']) => void
  onMonthsChange: (months: number) => void
}

export function StudioPanel({ tab, user, draft, onChange, onPickSet, onMonthsChange }: StudioPanelProps) {
  const panel = { user, style: draft.style, onChange }

  switch (tab) {
    case 'sets':
      return <SetsPanel user={user} style={draft.style} onPick={onPickSet} />
    case 'color':
      return <ColorPanel {...panel} />
    case 'plate':
      return <PlatePanel {...panel} />
    case 'frame':
      return <FramePanel {...panel} />
    case 'name':
      return <NamePanel {...panel} />
    case 'emblem':
      return <EmblemPanel {...panel} months={draft.months} onMonthsChange={onMonthsChange} />
    case 'finish':
      return <FinishPanel {...panel} />
    case 'effect':
      return <EffectPanel {...panel} />
  }
}
