import { format, parseISO } from 'date-fns'
import type { EntrySummary } from '../../../../shared/types'
import { MOOD_EMOJI } from '../../lib/moods'

interface Props {
  summary: EntrySummary
  onOpen: () => void
}

export function TimelineCard({ summary, onOpen }: Props) {
  const d = parseISO(summary.entryDate)
  const dateLabel = format(d, 'EEE · MMM d').toUpperCase()
  const preview = summary.preview.length > 0 ? summary.preview : 'No entry yet…'
  const isEmpty = summary.preview.length === 0
  const emoji = summary.mood ? MOOD_EMOJI[summary.mood] : null

  return (
    <button
      type="button"
      onClick={onOpen}
      className={[
        'block w-full text-left',
        'bg-panel border border-line rounded-[14px]',
        'px-5 py-[18px] mb-[14px]',
        'transition-all duration-[180ms]',
        'hover:border-accent hover:translate-x-[3px]',
      ].join(' ')}
    >
      <div className="flex items-center gap-3 mb-[9px]">
        <span className="text-[12.5px] text-text-dim font-semibold tracking-[0.3px]">
          {dateLabel}
        </span>
        {emoji ? <span className="text-[15px]">{emoji}</span> : null}
      </div>
      <div
        className={[
          'font-serif text-[15.5px] leading-[1.55]',
          isEmpty ? 'text-text-faint italic' : 'text-text-dim',
        ].join(' ')}
      >
        {preview}
      </div>
    </button>
  )
}
