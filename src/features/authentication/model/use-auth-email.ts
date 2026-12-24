import { create } from 'zustand'

interface AuthEmailState {
  email: string
  setEmail: (email: string) => void
}

export const useAuthEmail = create<AuthEmailState>((set) => ({
  email: '',
  setEmail: (email) => set({ email: email.trim() })
}))
