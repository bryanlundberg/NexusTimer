import { useEffect, useState } from 'react'
import { useTimerStore } from '@/shared/model/timer/useTimerStore'
import { getStoredSelectedCubeId } from '@/shared/lib/selectedCubeStorage'
import { cubesDB } from '@/entities/cube/api/indexdb'

const RETRY_DELAYS_MS = [250, 1000]
const SLOW_RETRY_MS = 5000

export function useAppInit() {
  const setCubes = useTimerStore((store) => store.setCubes)
  const setSelectedCube = useTimerStore((store) => store.setSelectedCube)
  const setNewScramble = useTimerStore((store) => store.setNewScramble)
  const [isAppReady, setIsAppReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let failures = 0
    let retryTimer: ReturnType<typeof setTimeout> | undefined

    const loadData = async () => {
      const cubes = await cubesDB.getAll()
      if (cancelled) return
      setCubes(cubes)

      const storedCubeId = getStoredSelectedCubeId()
      const storedCube = storedCubeId ? cubes.find((cube) => cube.id === storedCubeId) : undefined

      if (storedCube) {
        setSelectedCube(storedCube)
        setNewScramble(storedCube)
      } else {
        setSelectedCube(null)
      }

      setIsAppReady(true)
    }

    const attempt = () => {
      loadData().catch((error) => {
        if (cancelled) return
        if (failures === 0) console.error('Failed to load cubes:', error)
        if (failures >= RETRY_DELAYS_MS.length) setIsAppReady(true)
        retryTimer = setTimeout(attempt, RETRY_DELAYS_MS[failures] ?? SLOW_RETRY_MS)
        failures += 1
      })
    }

    attempt()

    return () => {
      cancelled = true
      clearTimeout(retryTimer)
    }
  }, [])

  return { isAppReady }
}
