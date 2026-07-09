import { useQuery } from '@tanstack/react-query'
import { CalendarDays, LayoutList, PenLine, Settings as SettingsIcon, type LucideIcon } from 'lucide-react'
import { api } from '../lib/api'
import { useUi, type Route } from '../store/ui'

interface NavItem {
  route: Route
  label: string
  Icon: LucideIcon
}

const NAV: NavItem[] = [
  { route: 'today', label: 'Today', Icon: PenLine },
  { route: 'timeline', label: 'Timeline', Icon: LayoutList },
  { route: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { route: 'settings', label: 'Settings', Icon: SettingsIcon },
]

export function Rail() {
  const route = useUi((s) => s.route)
  const setRoute = useUi((s) => s.setRoute)
  const streak = useQuery({ queryKey: ['streak'], queryFn: () => api.getStreak() })
  const current = streak.data?.current ?? 0

  return (
    <aside className="w-[232px] shrink-0 bg-rail border-r border-line px-[14px] py-[22px] flex flex-col gap-1">
      <Brand />
      <nav className="flex flex-col gap-1 mt-2">
        {NAV.map((n) => (
          <NavItemButton
            key={n.route}
            item={n}
            active={route === n.route}
            onClick={() => setRoute(n.route)}
          />
        ))}
      </nav>
      <div className="flex-1" />
      <StreakCard current={current} />
      <ThemeToggle />
    </aside>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-[10px] px-[10px] pt-1 pb-5">
      <span
        aria-hidden
        className="w-[22px] h-[22px] rounded-[7px] flex items-center justify-center text-[13px]"
        style={{ background: 'linear-gradient(135deg, var(--accent), #d98b6a)' }}
      >
        ✦
      </span>
      <h1 className="text-[14.5px] font-semibold tracking-[0.2px]">Grateful</h1>
    </div>
  )
}

function NavItemButton({
  item,
  active,
  onClick,
}: {
  item: NavItem
  active: boolean
  onClick: () => void
}) {
  const { Icon, label } = item
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'flex items-center gap-[11px] w-full text-left',
        'px-[11px] py-[9px] rounded-[9px]',
        'text-[13.5px] font-medium transition-colors duration-150',
        active ? 'bg-accent-soft text-accent' : 'text-text-dim hover:bg-panel-2 hover:text-text',
      ].join(' ')}
    >
      <Icon size={17} className="opacity-90 shrink-0" />
      {label}
    </button>
  )
}

function StreakCard({ current }: { current: number }) {
  return (
    <div className="bg-panel-2 rounded-[12px] p-[13px] text-center mb-2">
      <div className="text-[26px] font-bold font-serif text-accent leading-none">{current}</div>
      <div className="text-[11px] text-text-dim mt-1 tracking-[0.3px]">DAY STREAK · 🔥</div>
    </div>
  )
}

function ThemeToggle() {
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  return (
    <button
      type="button"
      onClick={() => {
        const next = theme === 'dark' ? 'light' : 'dark'
        setTheme(next)
        // Fire-and-forget persistence — theme is a UI preference but
        // 04-BUILD-PLAN.md Phase 4 step 3 says persist to settings.theme.
        void api.updateSettings({ theme: next })
      }}
      className={[
        'flex items-center justify-center gap-2 p-2 rounded-[9px]',
        'text-[12px] text-text-faint border border-line hover:text-text',
      ].join(' ')}
    >
      ◑ Toggle theme
    </button>
  )
}
