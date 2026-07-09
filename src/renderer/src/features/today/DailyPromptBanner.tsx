import { useQuery } from '@tanstack/react-query'
import { X } from 'lucide-react'
import { useState } from 'react'
import { api } from '../../lib/api'

const ONBOARDING_COPY =
  'Welcome. Start small — three quiet things you noticed today. No pressure, no streak yet.'

export function DailyPromptBanner() {
  const [dismissed, setDismissed] = useState(false)
  const prompt = useQuery({ queryKey: ['dailyPrompt'], queryFn: () => api.getDailyPrompt() })
  const stats = useQuery({ queryKey: ['stats'], queryFn: () => api.getStats() })

  if (dismissed) return null
  const isFirstRun = stats.data?.totalEntries === 0
  const text = isFirstRun ? ONBOARDING_COPY : prompt.data?.text
  if (!text) return null

  return (
    <div
      className={[
        'mt-[26px] mb-2 px-[18px] py-[15px]',
        'border-l-[3px] border-accent bg-accent-soft',
        'rounded-r-[12px] rounded-l',
        'flex items-center justify-between gap-3',
      ].join(' ')}
    >
      <p className="font-serif italic text-[15.5px] text-text">“{text}”</p>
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
