import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { useEffect, useMemo, useState } from 'react'
import type {
  CompleteEntryResult,
  Entry,
  EntryFormat,
  EntryInput,
  GratitudeLine,
  Mood,
} from '../../../../shared/types'
import { api } from '../../lib/api'
import { CompleteButton } from './CompleteButton'
import { DailyPromptBanner } from './DailyPromptBanner'
import { FreeformArea } from './FreeformArea'
import { GratitudeLines } from './GratitudeLines'
import { MoodRow } from './MoodRow'
import { RewardToast } from './RewardToast'
import { useAutosave } from './useAutosave'

export function TodayScreen() {
  const today = useQuery({ queryKey: ['today'], queryFn: () => api.getToday() })

  return (
    <div className="max-w-[640px] mx-auto px-10 pt-16 pb-20">
      {today.data ? <TodayEditor entry={today.data} /> : null}
    </div>
  )
}

function TodayEditor({ entry }: { entry: Entry }) {
  const queryClient = useQueryClient()

  const [format_, setFormat] = useState<EntryFormat>(entry.format)
  const [mood, setMood] = useState<Mood | null>(entry.mood)
  const [body, setBody] = useState(entry.body)
  const [lines, setLines] = useState<GratitudeLine[]>(entry.lines)

  // If the underlying entry id changes (fresh day, or cross-window edit),
  // re-seed local state. Same id → keep the user's in-progress edits.
  useEffect(() => {
    setFormat(entry.format)
    setMood(entry.mood)
    setBody(entry.body)
    setLines(entry.lines)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id])

  const { schedule, status } = useAutosave()

  const queueSave = (
    patch: Partial<{
      format: EntryFormat
      mood: Mood | null
      body: string
      lines: GratitudeLine[]
    }>,
  ) => {
    const next: EntryInput = {
      id: entry.id,
      format: patch.format ?? format_,
      mood: patch.mood === undefined ? mood : patch.mood,
      body: patch.body ?? body,
      lines: patch.lines ?? lines,
    }
    schedule(next)
  }

  const dateLabel = useMemo(() => {
    const d = parseISO(entry.entryDate)
    return { weekday: format(d, 'EEEE'), long: format(d, 'MMMM d, yyyy') }
  }, [entry.entryDate])

  const [toast, setToast] = useState<string | null>(null)
  const alreadyCompleted = entry.completedAt !== null

  const complete = useMutation({
    mutationFn: () => api.completeEntry(entry.id),
    onSuccess: (result: CompleteEntryResult) => {
      queryClient.setQueryData(['today'], result.entry)
      queryClient.setQueryData(['streak'], result.streak)
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
      void queryClient.invalidateQueries({ queryKey: ['heatmap'] })
      void queryClient.invalidateQueries({ queryKey: ['entries'] })
      setToast(`🔥 Streak +1 — ${result.streak.current} days! Nice.`)
    },
  })

  // Cmd/Ctrl+Enter completes the day.
  useEffect(() => {
    if (alreadyCompleted) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        complete.mutate()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [alreadyCompleted, complete])

  return (
    <>
      <div className="text-[12px] tracking-[1.6px] uppercase text-text-faint font-semibold">
        {dateLabel.weekday}
      </div>
      <div className="font-serif text-[30px] font-medium mt-2">{dateLabel.long}</div>

      <DailyPromptBanner />

      <MoodRow
        value={mood}
        onChange={(m) => {
          setMood(m)
          queueSave({ mood: m })
        }}
      />

      {format_ === 'gratitude' ? (
        <>
          <div className="text-[13px] text-text-dim mt-[34px] mb-3">
            Three things I&rsquo;m grateful for today
          </div>
          <GratitudeLines
            lines={lines}
            onChange={(position, text) => {
              const next = lines.map((l) => (l.position === position ? { ...l, text } : l))
              setLines(next)
              queueSave({ lines: next })
            }}
          />
          <button
            type="button"
            onClick={() => {
              setFormat('freeform')
              queueSave({ format: 'freeform' })
            }}
            className="mt-[18px] inline-block text-[12.5px] text-accent hover:opacity-90"
          >
            ＋ Switch to freeform writing
          </button>
        </>
      ) : (
        <>
          <div className="text-[13px] text-text-dim mt-[34px] mb-1">Freeform</div>
          <FreeformArea
            value={body}
            onChange={(v) => {
              setBody(v)
              queueSave({ body: v })
            }}
          />
          <button
            type="button"
            onClick={() => {
              setFormat('gratitude')
              queueSave({ format: 'gratitude' })
            }}
            className="mt-[18px] inline-block text-[12.5px] text-accent hover:opacity-90"
          >
            ↩ Switch back to three lines
          </button>
        </>
      )}

      <CompleteButton
        status={status}
        completed={entry.completedAt !== null}
        disabled={complete.isPending}
        onComplete={() => complete.mutate()}
      />

      <RewardToast message={toast} onDismiss={() => setToast(null)} />
    </>
  )
}
