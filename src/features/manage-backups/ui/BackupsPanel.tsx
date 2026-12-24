import { BackupFileSection } from './BackupFileSection'
import { BackupStatus } from './BackupStatus'
import BackupsList from './BackupsList'

export function BackupsPanel() {
  return (
    <div className="flex flex-col gap-8">
      <BackupStatus />
      <BackupsList />
      <BackupFileSection />
    </div>
  )
}
