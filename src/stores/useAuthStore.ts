import { create } from 'zustand'

interface AuthState {
  isAuthenticated: boolean
  user: { email: string; name: string; org: string } | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  login: async (email: string, _password: string) => {
    await new Promise((r) => setTimeout(r, 800))
    set({
      isAuthenticated: true,
      user: {
        email,
        name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        org: 'NordSpace Ops',
      },
    })
  },
  logout: () => set({ isAuthenticated: false, user: null }),
}))
