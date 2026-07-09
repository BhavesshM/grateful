import { PlaceholderScreen as CalendarPlaceholder } from '../features/calendar/PlaceholderScreen'
import { PlaceholderScreen as SettingsPlaceholder } from '../features/settings/PlaceholderScreen'
import { PlaceholderScreen as TimelinePlaceholder } from '../features/timeline/PlaceholderScreen'
import { TodayScreen } from '../features/today/TodayScreen'
import { useUi } from '../store/ui'

export function RouteSwitch() {
  const route = useUi((s) => s.route)
  switch (route) {
    case 'today':
      return <TodayScreen />
    case 'timeline':
      return <TimelinePlaceholder title="Your journal" phase="Phase 5" />
    case 'calendar':
      return <CalendarPlaceholder title="Consistency" phase="Phase 6" />
    case 'settings':
      return <SettingsPlaceholder title="Settings" phase="Phase 7" />
  }
}
