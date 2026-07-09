import { useQuery } from '@tanstack/react-query'
import {
  addMonths,
  endOfMonth,
  format,
  getDay,
  getDaysInMonth,
  startOfMonth,
  subMonths,
} from 'date-fns'
import { useMemo } from 'react'
import type { Stats } from '../../../../shared/types'
import { api } from '../../lib/api'
import { MOOD_EMOJI } from '../../lib/moods'

const MONTHS_SHOWN = 3

export function CalendarScreen() {
  const today = useMemo(() => new Date(), [])
  const monthStarts = useMemo(() => {
    // Oldest → newest, so months read left-to-right chronologically.
    const first = startOfMonth(subMonths(today, MONTHS_SHOWN - 1))
    return Array.from({ length: MONTHS_SHOWN }, (_, i) => addMonths(first, i))
  }, [today])

  const range = useMemo(() => {
    const from = format(monthStarts[0], 'yyyy-MM-dd')
    const to = format(endOfMonth(monthStarts[monthStarts.length - 1]), 'yyyy-MM-dd')
    return { from, to }
  }, [monthStarts])

  const heatmap = useQuery({
    queryKey: ['heatmap', range.from, range.to],
    queryFn: () => api.getHeatmap(range),
  })
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => api.getStats() })

  const filledSet = useMemo(() => {
    const s = new Set<string>()
    for (const d of heatmap.data ?? []) if (d.count > 0) s.add(d.date)
    return s
  }, [heatmap.data])

  const isEmpty = stats.data?.totalEntries === 0

  return (
    <div className="max-w-[760px] mx-auto px-10 pt-14 pb-20">
      <div className="font-serif text-[26px] mb-1">Consistency</div>
      <div className="text-text-dim text-[13.5px] mb-[30px]">
        {isEmpty
          ? 'Complete your first entry to see it fill in here.'
          : 'Every filled square is a day you chose to notice something good.'}
      </div>

      <div className="bg-panel border border-line rounded-[16px] p-[26px]">
        <div className="flex gap-[30px] flex-wrap">
          {monthStarts.map((m) => (
            <MonthGrid key={format(m, 'yyyy-MM')} monthStart={m} filledSet={filledSet} />
          ))}
        </div>
        <Legend />
      </div>

      <StatsRow stats={stats.data} />
    </div>
  )
}

function MonthGrid({ monthStart, filledSet }: { monthStart: Date; filledSet: Set<string> }) {
  const daysInMonth = getDaysInMonth(monthStart)
  const leadBlanks = getDay(monthStart) // 0 = Sunday
  const cells: Array<{ key: string; date: string | null }> = []

  for (let i = 0; i < leadBlanks; i++) {
    cells.push({ key: `blank-${i}`, date: null })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = format(new Date(monthStart.getFullYear(), monthStart.getMonth(), d), 'yyyy-MM-dd')
    cells.push({ key: date, date })
  }

  return (
    <div className="month">
      <h4 className="text-[12px] text-text-dim mb-[10px] font-semibold tracking-[0.4px]">
        {format(monthStart, 'MMMM')}
      </h4>
      <div className="grid grid-cols-7 gap-[5px]">
        {cells.map((c) => (
          <div
            key={c.key}
            className={[
              'w-[15px] h-[15px] rounded-[4px]',
              c.date === null
                ? 'bg-transparent'
                : filledSet.has(c.date)
                  ? 'bg-accent'
                  : 'bg-panel-2',
            ].join(' ')}
            title={c.date ?? undefined}
          />
        ))}
      </div>
    </div>
  )
}

function Legend() {
  return (
    <div className="flex items-center gap-2 mt-6 text-[11.5px] text-text-faint">
      Less
      <span className="w-[12px] h-[12px] rounded-[4px] bg-panel-2" />
      <span className="w-[12px] h-[12px] rounded-[4px] bg-[rgba(232,168,124,0.35)]" />
      <span className="w-[12px] h-[12px] rounded-[4px] bg-[rgba(232,168,124,0.6)]" />
      <span className="w-[12px] h-[12px] rounded-[4px] bg-accent" />
      More
    </div>
  )
}

function StatsRow({ stats }: { stats: Stats | undefined }) {
  const items: Array<{ v: string; k: string }> = stats
    ? [
        { v: String(stats.currentStreak), k: 'Current streak' },
        { v: String(stats.longestStreak), k: 'Longest streak' },
        { v: String(stats.totalEntries), k: 'Total entries' },
        { v: stats.topMood ? MOOD_EMOJI[stats.topMood] : '–', k: 'Top mood' },
      ]
    : []

  return (
    <div className="flex gap-4 mt-7">
      {items.map((s) => (
        <div
          key={s.k}
          className="flex-1 bg-panel border border-line rounded-[14px] p-[18px] text-center"
        >
          <div className="text-[24px] font-bold font-serif text-accent">{s.v}</div>
          <div className="text-[11.5px] text-text-dim mt-[3px]">{s.k}</div>
        </div>
      ))}
    </div>
  )
}
