import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import type { EntrySummary } from '../../../../shared/types'
import { api } from '../../lib/api'
import { EntryDetail } from './EntryDetail'
import { TimelineCard } from './TimelineCard'

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 250

export function TimelineScreen() {
  const [openDate, setOpenDate] = useState<string | null>(null)

  if (openDate) {
    return <EntryDetail entryDate={openDate} onBack={() => setOpenDate(null)} />
  }

  return <TimelineList onOpen={(s) => setOpenDate(s.entryDate)} />
}

function TimelineList({ onOpen }: { onOpen: (s: EntrySummary) => void }) {
  const [rawQuery, setRawQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(rawQuery.trim()), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(t)
  }, [rawQuery])

  const isSearching = debouncedQuery.length > 0

  const list = useInfiniteQuery({
    queryKey: ['entries', 'list'],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => api.listEntries(PAGE_SIZE, pageParam as number),
    getNextPageParam: (last, allPages) =>
      last.length < PAGE_SIZE ? undefined : allPages.length * PAGE_SIZE,
    enabled: !isSearching,
  })

  const search = useQuery({
    queryKey: ['entries', 'search', debouncedQuery],
    queryFn: () => api.searchEntries(debouncedQuery),
    enabled: isSearching,
  })

  const items = useMemo<EntrySummary[]>(() => {
    if (isSearching) return search.data ?? []
    return list.data?.pages.flat() ?? []
  }, [isSearching, list.data, search.data])

  return (
    <div className="max-w-[760px] mx-auto px-10 pt-14 pb-20">
      <div className="font-serif text-[26px] mb-1">Your journal</div>
      <div className="text-text-dim text-[13.5px] mb-[30px]">
        Every day you showed up. Scroll back and relive the good ones.
      </div>

      <input
        type="text"
        value={rawQuery}
        onChange={(e) => setRawQuery(e.target.value)}
        placeholder="🔍  Search your entries…"
        className={[
          'w-full px-4 py-3 rounded-[11px]',
          'border border-line bg-panel',
          'text-text text-[13.5px] placeholder:text-text-faint',
          'mb-[26px] focus:outline-none focus:border-accent transition-colors',
        ].join(' ')}
      />

      <ListBody
        isSearching={isSearching}
        items={items}
        loading={isSearching ? search.isFetching : list.isFetching && !list.data}
        onOpen={onOpen}
      />

      {!isSearching && list.hasNextPage ? (
        <div className="flex justify-center mt-4">
          <button
            type="button"
            onClick={() => void list.fetchNextPage()}
            disabled={list.isFetchingNextPage}
            className={[
              'px-4 py-2 rounded-[9px] text-[12.5px]',
              'text-text-dim border border-line hover:text-text hover:border-accent',
              'transition-colors disabled:opacity-50',
            ].join(' ')}
          >
            {list.isFetchingNextPage ? 'Loading…' : 'Load more'}
          </button>
        </div>
      ) : null}
    </div>
  )
}

function ListBody({
  isSearching,
  items,
  loading,
  onOpen,
}: {
  isSearching: boolean
  items: EntrySummary[]
  loading: boolean
  onOpen: (s: EntrySummary) => void
}) {
  if (loading && items.length === 0) {
    return <div className="text-text-faint text-[13px]">Loading…</div>
  }
  if (items.length === 0) {
    return (
      <div className="text-text-faint text-[13px] italic">
        {isSearching
          ? 'No entries match that search.'
          : 'No entries yet. Your journal will appear here as you write.'}
      </div>
    )
  }
  return (
    <div>
      {items.map((s) => (
        <TimelineCard key={s.id} summary={s} onOpen={() => onOpen(s)} />
      ))}
    </div>
  )
}
