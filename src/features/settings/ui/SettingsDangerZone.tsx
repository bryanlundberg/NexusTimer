'use client'
import { useTranslations } from 'next-intl'
import { ResetGlyph, TrashGlyph } from '@/components/ui/glyph-icons'
import { MenuSection } from './MenuSection'
import { MenuActionRow } from './MenuActionRow'

interface SettingsDangerZoneProps {
  onResetSettings: () => void
  onDeleteAppData: () => void
}

export default function SettingsDangerZone({ onResetSettings, onDeleteAppData }: SettingsDangerZoneProps) {
  const t = useTranslations('Index')

  return (
    <MenuSection title={t('SettingsPage.danger-zone')} tone="destructive" className="mb-10">
      <MenuActionRow
        tone="destructive"
        icon={<ResetGlyph />}
        label={t('SettingsPage.reset-settings')}
        onClick={onResetSettings}
        data-testid="reset-settings-button"
      />
      <MenuActionRow
        tone="destructive"
        icon={<TrashGlyph />}
        label={t('SettingsPage.delete-app-data')}
        onClick={onDeleteAppData}
        data-testid="delete-app-data-button"
      />
    </MenuSection>
  )
}
