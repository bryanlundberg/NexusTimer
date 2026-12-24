'use client'

import { useTranslations } from 'next-intl'
import { ExportIcon } from '@/components/ui/settings-icons'
import { cubesDB } from '@/entities/cube/api/indexdb'
import exportDataToFile from '@/features/settings/lib/exportDataToFile'
import { MenuActionRow } from '@/features/settings/ui/MenuActionRow'
import { MenuLinkRow } from '@/features/settings/ui/MenuLinkRow'
import { MenuSection } from '@/features/settings/ui/MenuSection'

export function BackupFileSection() {
  const t = useTranslations('Index.Settings-menu')

  const handleExport = async () => {
    try {
      await exportDataToFile(await cubesDB.getAllDatabase())
    } catch (error) {
      console.error('Error exporting data:', error)
    }
  }

  return (
    <MenuSection id="backup-file" title={t('data')}>
      <MenuLinkRow href="/options?redirect=import" label={t('import-from-file')} />
      <MenuActionRow icon={<ExportIcon />} label={t('export-to-file')} onClick={handleExport} />
    </MenuSection>
  )
}
