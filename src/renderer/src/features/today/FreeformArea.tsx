interface Props {
  value: string
  onChange: (v: string) => void
}

export function FreeformArea({ value, onChange }: Props) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Write freely — as much or as little as you'd like…"
      className={[
        'mt-4 w-full min-h-[240px] resize-y',
        'bg-transparent border-none outline-none',
        'font-serif text-[18px] leading-[1.55] text-text',
        'placeholder:text-text-faint placeholder:italic',
      ].join(' ')}
    />
  )
}
