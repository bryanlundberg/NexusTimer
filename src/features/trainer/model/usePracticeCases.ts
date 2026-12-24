import { useRouter } from '@/shared/config/i18n/navigation'
import { useTrainerStore } from '@/features/trainer/model/useTrainerStore'

export const usePracticeCases = () => {
  const router = useRouter()
  const setPickedIds = useTrainerStore((s) => s.setPickedIds)

  return (caseIds?: string[]) => {
    if (caseIds?.length) setPickedIds(new Set(caseIds))
    router.push('/algorithms/trainer')
  }
}
