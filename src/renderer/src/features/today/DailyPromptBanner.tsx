import { X } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../lib/api'

export function DailyPromptBanner() {
  const [dismissed, setDismissed] = useState(false)
  const prompt = useQuery({ queryKey: ['dailyPrompt'], queryFn: () => api.getDailyPrompt() })

  if (dismissed || !prompt.data) return null

  return (
    <div
      className={[
        'mt-[26px] mb-2 px-[18px] py-[15px]',
        'border-l-[3px] border-accent bg-accent-soft',
        'rounded-r-[12px] rounded-l',
        'flex items-center justify-between gap-3',
      ].join(' ')}
    >
      <p className="font-serif italic text-[15.5px] text-text">“{prompt.data.text}”</p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss prompt"
        className="text-text-faint hover:text-text-dim transition-colors"
      >
        <X size={16} />
      </button>
    </div>
  )
}
