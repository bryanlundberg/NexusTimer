import { useState } from 'react'

type Snapshot = { listKey: string; firstId: string | undefined; count: number; enteringId: string | null }

export function useEnteringRow(listKey: string, firstId: string | undefined, count: number): string | null {
  const [snapshot, setSnapshot] = useState<Snapshot>({ listKey, firstId, count, enteringId: null })

  if (snapshot.listKey !== listKey || snapshot.firstId !== firstId || snapshot.count !== count) {
    const grew = snapshot.listKey === listKey && snapshot.count > 0 && count > snapshot.count
    const enteringId = grew && firstId !== snapshot.firstId ? (firstId ?? null) : null
    setSnapshot({ listKey, firstId, count, enteringId })
    return enteringId
  }

  return snapshot.enteringId
}
