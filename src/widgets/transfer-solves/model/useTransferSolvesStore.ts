import { create } from 'zustand'

interface TransferSolvesState {
  selectedSolves: string[]
  setSelectedSolves: (solves: string[]) => void
  clearSelectedSolves: () => void
}

export const useTransferSolvesStore = create<TransferSolvesState>((set) => ({
  selectedSolves: [],
  setSelectedSolves: (solves) => set({ selectedSolves: solves }),
  clearSelectedSolves: () => set({ selectedSolves: [] })
}))
