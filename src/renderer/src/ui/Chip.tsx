import type { ReactNode } from 'react'

// Mood chip base — vertical stack of emoji + label. Selected state uses
// accent-soft bg + accent border + accent text (design spec §5).
interface Props {
  selected: boolean
  onClick: () => void
  emoji: string
  label: ReactNode
}

export function Chip({ selected, onClick, emoji, label }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'flex flex-col items-center gap-[5px]',
        'px-[14px] py-[9px] rounded-chip border',
        'text-[11.5px] transition-[background-color,border-color,color] duration-150',
        selected
          ? 'bg-accent-soft border-accent text-accent'
          : 'bg-panel border-line text-text-dim hover:border-accent',
      ].join(' ')}
    >
      <span className="text-[20px] leading-none">{emoji}</span>
      {label}
    </button>
  )
}
