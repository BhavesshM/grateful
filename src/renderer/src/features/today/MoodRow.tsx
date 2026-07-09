import type { Mood } from '../../../../shared/types'
import { Chip } from '../../ui/Chip'

const MOODS: { key: Mood; emoji: string; label: string }[] = [
  { key: 'calm', emoji: '😌', label: 'Calm' },
  { key: 'grateful', emoji: '🙏', label: 'Grateful' },
  { key: 'happy', emoji: '😊', label: 'Happy' },
  { key: 'tired', emoji: '😴', label: 'Tired' },
  { key: 'anxious', emoji: '😟', label: 'Anxious' },
]

interface Props {
  value: Mood | null
  onChange: (m: Mood | null) => void
}

export function MoodRow({ value, onChange }: Props) {
  return (
    <div className="mt-[30px] mb-1.5">
      <div className="text-[13px] text-text-dim mb-[10px]">How are you feeling right now?</div>
      <div className="flex gap-[10px] flex-wrap">
        {MOODS.map((m) => (
          <Chip
            key={m.key}
            selected={value === m.key}
            // Tapping the selected mood clears it (optional, per PRD 4.2).
            onClick={() => onChange(value === m.key ? null : m.key)}
            emoji={m.emoji}
            label={m.label}
          />
        ))}
      </div>
    </div>
  )
}
