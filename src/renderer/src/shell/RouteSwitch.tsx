import { CalendarScreen } from '../features/calendar/CalendarScreen'
import { SettingsScreen } from '../features/settings/SettingsScreen'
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
      return <CalendarScreen />
    case 'settings':
      return <SettingsScreen />
  }
}
