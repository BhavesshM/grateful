import { PlaceholderScreen as CalendarPlaceholder } from '../features/calendar/PlaceholderScreen'
import { PlaceholderScreen as SettingsPlaceholder } from '../features/settings/PlaceholderScreen'
import { TimelineScreen } from '../features/timeline/TimelineScreen'
import { TodayScreen } from '../features/today/TodayScreen'
import { useUi } from '../store/ui'

export function RouteSwitch() {
  const route = useUi((s) => s.route)
  switch (route) {
    case 'today':
      return <TodayScreen />
    case 'timeline':
      return <TimelineScreen />
    case 'calendar':
      return <CalendarPlaceholder title="Consistency" phase="Phase 6" />
    case 'settings':
      return <SettingsPlaceholder title="Settings" phase="Phase 7" />
  }
}
