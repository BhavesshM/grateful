import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../lib/api'
import { useUi } from '../store/ui'
import { Rail } from './Rail'
import { RouteSwitch } from './RouteSwitch'

export function Shell() {
  // Hydrate theme from persisted settings once on mount.
  const settings = useQuery({ queryKey: ['settings'], queryFn: () => api.getSettings() })
  const setTheme = useUi((s) => s.setTheme)
  useEffect(() => {
    if (settings.data) setTheme(settings.data.theme)
  }, [settings.data, setTheme])

  return (
    <div className="grid grid-cols-[232px_1fr] h-screen">
      <Rail />
      <main className="overflow-y-auto relative">
        <RouteSwitch />
      </main>
    </div>
  )
}
