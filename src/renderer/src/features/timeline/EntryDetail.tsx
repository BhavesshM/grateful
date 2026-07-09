import { useQuery, useQueryClient } from '@tanstack/react-query'
import { format, parseISO } from 'date-fns'
import { ChevronLeft } from 'lucide-react'
import { useEffect, useState } from 'react'
import type {
  Entry,
  EntryFormat,
  EntryInput,
  GratitudeLine,
  Mood,
} from '../../../../shared/types'
import { api } from '../../lib/api'
import { FreeformArea } from '../today/FreeformArea'
import { GratitudeLines } from '../today/GratitudeLines'
import { MoodRow } from '../today/MoodRow'
import { useAutosave } from '../today/useAutosave'

interface Props {
  entryDate: string
  onBack: () => void
}

export function EntryDetail({ entryDate, onBack }: Props) {
  const query = useQuery({
    queryKey: ['entry', entryDate],
    queryFn: () => api.getEntry(entryDate),
  })

  return (
    <div className="max-w-[760px] mx-auto px-10 pt-14 pb-20">
      <button
        type="button"
        onClick={onBack}
        className="flex items-center gap-1 text-[13px] text-text-dim hover:text-text mb-6"
      >
        <ChevronLeft size={16} />
        Back to journal
      </button>
      {query.data ? <Editor entry={query.data} /> : null}
      {query.isSuccess && !query.data ? (
        <div className="text-text-faint text-[13px]">Entry not found.</div>
      ) : null}
    </div>
  )
}

function Editor({ entry }: { entry: Entry }) {
  const qc = useQueryClient()
  const [format_, setFormat] = useState<EntryFormat>(entry.format)
  const [mood, setMood] = useState<Mood | null>(entry.mood)
  const [body, setBody] = useState(entry.body)
  const [lines, setLines] = useState<GratitudeLine[]>(entry.lines)

  useEffect(() => {
    setFormat(entry.format)
    setMood(entry.mood)
    setBody(entry.body)
    setLines(entry.lines)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id])

  const { schedule, status } = useAutosave({
    onSaved: (updated) => {
      qc.setQueryData(['entry', entry.entryDate], updated)
      // Timeline list previews may need refreshing.
      void qc.invalidateQueries({ queryKey: ['entries'] })
      // If we edited today's entry from Timeline, keep Today in sync.
      qc.setQueryData(['today'], (prev: Entry | undefined) =>
        prev && prev.id === updated.id ? updated : prev,
      )
    },
  })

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

  const d = parseISO(entry.entryDate)

  return (
    <>
      <div className="text-[12px] tracking-[1.6px] uppercase text-text-faint font-semibold">
        {format(d, 'EEEE')}
      </div>
      <div className="flex items-baseline gap-4 mt-2">
        <div className="font-serif text-[30px] font-medium">
          {format(d, 'MMMM d, yyyy')}
        </div>
        {entry.completedAt ? (
          <span className="text-[11px] text-success uppercase tracking-[0.4px]">
            ✓ Completed
          </span>
        ) : null}
      </div>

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
            Three things I&rsquo;m grateful for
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

      <div className="mt-[34px] flex items-center gap-[7px] text-[12px] text-text-faint">
        <span
          className={`w-[7px] h-[7px] rounded-full ${status === 'saving' ? 'bg-text-faint' : 'bg-success'}`}
        />
        {status === 'saving' ? 'Saving…' : 'Saved automatically'}
      </div>
    </>
  )
}
