import { backupFragment, type CurrentBackup } from '@nexustimer/contracts'
import { fetchCurrentBackup } from '@/shared/model/backup/pullIfBehind'
import { readSyncMarker } from '@/shared/model/backup/syncMarker'

interface WaitOptions {
  attempts?: number
  delay?: number
  fetchCurrent?: () => Promise<CurrentBackup | null>
}

// The API answers an upload before storing it, so only its current backup proves the file exists.
export async function waitForStoredBackup(
  userId: string,
  { attempts = 20, delay = 1500, fetchCurrent = fetchCurrentBackup }: WaitOptions = {}
): Promise<boolean> {
  const uploaded = await readSyncMarker(userId)
  if (!uploaded) return false

  for (let attempt = 0; attempt < attempts; attempt++) {
    if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, delay))
    try {
      const current = await fetchCurrent()
      if (current && backupFragment(current.url) === uploaded) return true
    } catch (error) {
      console.error(error)
    }
  }

  return false
}
