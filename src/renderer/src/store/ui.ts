import { create } from 'zustand'
import type { Theme } from '../../../shared/types'

export type Route = 'today' | 'timeline' | 'calendar' | 'settings'

interface UiState {
  theme: Theme
  route: Route
  setTheme: (t: Theme) => void
  setRoute: (r: Route) => void
}

export const useUi = create<UiState>((set) => ({
  theme: 'dark',
  route: 'today',
  setTheme: (theme) => {
    document.documentElement.dataset.theme = theme
    set({ theme })
  },
  setRoute: (route) => set({ route }),
}))
