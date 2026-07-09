interface Props {
  title: string
  phase: string
}

export function PlaceholderScreen({ title, phase }: Props) {
  return (
    <div className="max-w-[760px] mx-auto px-10 pt-14 pb-20">
      <div className="font-serif text-[26px] mb-1">{title}</div>
      <div className="text-text-dim text-[13.5px] mb-8">Coming in {phase}.</div>
    </div>
  )
}
