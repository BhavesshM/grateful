import { QueryClient } from '@tanstack/react-query'

// Defaults tuned for a local-first desktop app:
// - staleTime is generous — data changes only via mutations we control,
//   so aggressive background refetching is wasted work.
// - retry: 0 — an IPC failure is deterministic; retrying hides the real error.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 0,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
})
