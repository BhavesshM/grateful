import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { Entry, EntryInput } from '../../../../shared/types'
import { api } from '../../lib/api'

const DEBOUNCE_MS = 600

export type SaveStatus = 'idle' | 'saving' | 'saved'

interface Options {
  // Override the default cache write (which updates ['today']).
  onSaved?: (entry: Entry) => void
}

// Debounced autosave. Every call to `schedule(input)` restarts the debounce
// window. When the window fires, we call api.saveEntry and track a monotonic
// seq so late responses from an earlier save don't overwrite a fresher one.
export function useAutosave(options?: Options) {
  const queryClient = useQueryClient()
  const timerRef = useRef<number | null>(null)
  const inflightSeqRef = useRef(0)
  const latestAppliedRef = useRef(0)
  const [status, setStatus] = useState<SaveStatus>('idle')
  const onSavedRef = useRef(options?.onSaved)
  onSavedRef.current = options?.onSaved

  const flush = async (input: EntryInput) => {
    const seq = ++inflightSeqRef.current
    setStatus('saving')
    try {
      const entry: Entry = await api.saveEntry(input)
      if (seq < latestAppliedRef.current) return
      latestAppliedRef.current = seq
      if (onSavedRef.current) {
        onSavedRef.current(entry)
      } else {
        queryClient.setQueryData<Entry>(['today'], entry)
      }
      if (seq === inflightSeqRef.current) setStatus('saved')
    } catch {
      setStatus('idle')
    }
  }

  const schedule = (input: EntryInput) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    setStatus('saving')
    timerRef.current = window.setTimeout(() => {
      void flush(input)
    }, DEBOUNCE_MS)
  }

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    },
    [],
  )

  return { schedule, status }
}
