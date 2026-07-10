import type { GratitudeLine } from '../../../../shared/types'

const PLACEHOLDERS = [
  'A warm coffee and a quiet morning…',
  'Something small that made you smile…',
  'Someone you appreciated today…',
]

interface Props {
  lines: GratitudeLine[]
  onChange: (position: number, text: string) => void
}

export function GratitudeLines({ lines, onChange }: Props) {
  return (
    <div className="mt-3">
      {lines.map((line, i) => (
        <div key={line.position} className="flex items-baseline gap-[14px] py-[13px] border-b border-line">
          <span className="font-serif text-[15px] text-accent w-[18px] opacity-80">
            {line.position + 1}
          </span>
          <input
            type="text"
            className={[
              'flex-1 bg-transparent border-none outline-none',
              'font-serif text-[18px] leading-[1.5] text-text',
              'placeholder:text-text-faint placeholder:italic',
            ].join(' ')}
            value={line.text}
            placeholder={PLACEHOLDERS[i] ?? 'Something you noticed…'}
            onChange={(e) => onChange(line.position, e.target.value)}
          />
        </div>
      ))}
    </div>
  )
}
