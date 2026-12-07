import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { deleteSolvesBatch } from '@/features/manage-solves/api/deleteSolvesBatch'
import { moveSolvesBatch } from '@/features/manage-solves/api/moveSolvesBatch'
import { SolveTab } from '@/shared/types/enums'
import { flySolvesToTab } from '@/shared/lib/flySolvesToTab'
import { discardSolveCards } from '@/shared/lib/discardSolveCards'

export default function useSolvesBulkActions(tab: SolveTab) {
  const selectedCube = useTimerStore((store) => store.selectedCube)
  const patchCube = useTimerStore((store) => store.patchCube)

  const deleteSelected = async (solveIds: string[]) => {
    if (!selectedCube || solveIds.length === 0) return
    const updated = await deleteSolvesBatch({ cubeId: selectedCube.id, solveIds, solveTab: tab })
    discardSolveCards(solveIds)
    patchCube(updated)
  }

  const moveSelectedToHistory = async (solveIds: string[]) => {
    if (!selectedCube || solveIds.length === 0) return
    const updated = await moveSolvesBatch({ cubeId: selectedCube.id, solveIds, fromTab: tab })
    flySolvesToTab(tab === SolveTab.SESSION ? SolveTab.ALL : SolveTab.SESSION, solveIds)
    patchCube(updated)
  }

  return {
    deleteSelected,
    moveSelectedToHistory
  }
}
