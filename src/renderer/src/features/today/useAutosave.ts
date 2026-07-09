import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import type { Entry, EntryInput } from '../../../../shared/types'
import { api } from '../../lib/api'

const DEBOUNCE_MS = 600

export type SaveStatus = 'idle' | 'saving' | 'saved'

// Debounced autosave. Every call to `schedule(input)` restarts the debounce
// window. When the window fires, we call api.saveEntry and track a monotonic
// seq so late responses from an earlier save don't overwrite a fresher one.
export function useAutosave() {
  const queryClient = useQueryClient()
  const timerRef = useRef<number | null>(null)
  const inflightSeqRef = useRef(0)
  const latestAppliedRef = useRef(0)
  const [status, setStatus] = useState<SaveStatus>('idle')

  const flush = async (input: EntryInput) => {
    const seq = ++inflightSeqRef.current
    setStatus('saving')
    try {
      const entry: Entry = await api.saveEntry(input)
      // Ignore stale responses.
      if (seq < latestAppliedRef.current) return
      latestAppliedRef.current = seq
      queryClient.setQueryData<Entry>(['today'], entry)
      // If no newer schedule() has fired since this save started, we're saved.
      if (seq === inflightSeqRef.current) setStatus('saved')
    } catch {
      // Surface as idle — Phase 8 will add real error UI.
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
