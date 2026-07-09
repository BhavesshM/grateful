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

  const route = useUi((s) => s.route)

  return (
    <div className="grid grid-cols-[232px_1fr] h-screen">
      <Rail />
      <main className="overflow-y-auto relative">
        {/* key by route so React remounts the subtree — cheap way to re-trigger
         * the fade animation on every route change without extra state. */}
        <div key={route} className="screen-fade">
          <RouteSwitch />
        </div>
      </main>
    </div>
  )
}
