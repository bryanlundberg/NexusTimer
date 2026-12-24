import useSWR from 'swr'
import { apiRequest } from '@/shared/api/client'
import { BackupFile } from './types'

export const BACKUPS_KEY = '/api/v1/backups'

export const useBackups = () => {
  const { data, error, isLoading, mutate } = useSWR<BackupFile[]>(BACKUPS_KEY, (url: string) =>
    apiRequest<BackupFile[]>(url)
  )

  return {
    backups: data ?? [],
    isLoading,
    isError: !!error && !data,
    mutate
  }
}
