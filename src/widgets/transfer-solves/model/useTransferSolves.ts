import { useTranslations } from 'next-intl'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { useQueryState } from 'nuqs'
import { useEffect, useMemo, useState } from 'react'
import { orderBy } from 'es-toolkit'
import { toast } from 'sonner'
import { useTransferSolvesStore } from '@/widgets/transfer-solves/model/useTransferSolvesStore'
import { STATES } from '@/shared/const/states'
import { canTransfer, transferSolves } from '@/widgets/transfer-solves/lib/transferSolves'
import { cubesDB } from '@/entities/cube/api/indexdb'

export default function useTransferSolves() {
  const t = useTranslations('Index.TransferSolvesPage')
  const cubes = useTimerStore((state) => state.cubes)
  const patchCubes = useTimerStore((state) => state.patchCubes)
  const [sourceCollection, setSourceCollection] = useQueryState(STATES.TRANSFER_SOLVES_PAGE.SOURCE_COLLECTION.KEY, {
    defaultValue: STATES.TRANSFER_SOLVES_PAGE.SOURCE_COLLECTION.DEFAULT_VALUE
  })
  const [destinationCollection, setDestinationCollection] = useQueryState(
    STATES.TRANSFER_SOLVES_PAGE.DESTINATION_COLLECTION.KEY,
    { defaultValue: STATES.TRANSFER_SOLVES_PAGE.DESTINATION_COLLECTION.DEFAULT_VALUE }
  )
  const selectedSolves = useTransferSolvesStore((s) => s.selectedSolves)
  const setSelectedSolves = useTransferSolvesStore((s) => s.setSelectedSolves)
  const clearSelectedSolves = useTransferSolvesStore((s) => s.clearSelectedSolves)
  const [isTransferring, setIsTransferring] = useState<boolean>(false)

  const sourceCube = cubes?.find((cube) => cube.id === sourceCollection)
  const destinations = sourceCube ? (cubes ?? []).filter((cube) => canTransfer(sourceCube, cube)) : []
  const destinationCube = destinations.find((cube) => cube.id === destinationCollection)

  const displaySolves = useMemo(() => {
    const session = cubes?.find((cube) => cube.id === sourceCollection)?.solves.session || []
    return orderBy(
      session.filter((solve) => !solve?.isDeleted),
      ['endTime'],
      ['desc']
    )
  }, [sourceCollection, cubes])

  useEffect(() => {
    return () => {
      clearSelectedSolves()
    }
  }, [clearSelectedSolves])

  const changeSource = (id: string) => {
    void setSourceCollection(id)
    void setDestinationCollection('')
    clearSelectedSolves()
  }

  const handleTransfer = async () => {
    if (!sourceCube || !destinationCube || isTransferring || selectedSolves.length === 0) return
    setIsTransferring(true)

    try {
      const next = transferSolves(sourceCube, destinationCube, selectedSolves, Date.now())
      const liveDestination = await cubesDB.update(next.destination)
      const liveSource = await cubesDB.update(next.source)

      patchCubes([liveSource, liveDestination])
      toast.success(t('transferred', { count: selectedSolves.length, name: destinationCube.name }))
      clearSelectedSolves()
    } catch (error) {
      console.error('Error transferring solves:', error)
      toast.error(t('failed-transfer'))
    } finally {
      setIsTransferring(false)
    }
  }

  return {
    cubes: cubes ?? [],
    sourceCube,
    destinations,
    destinationCube,
    changeSource,
    changeDestination: setDestinationCollection,
    selectedSolves,
    setSelectedSolves,
    isTransferring,
    displaySolves,
    handleTransfer
  }
}
