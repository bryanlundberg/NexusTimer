import { create } from 'zustand'

type UseEventModalStore = {
  isOpen: boolean
  open: () => void
  setOpen: (isOpen: boolean) => void
}

export const useEventModalStore = create<UseEventModalStore>((set) => ({
  isOpen: false,
  open: () => set({ isOpen: true }),
  setOpen: (isOpen) => set({ isOpen })
}))
