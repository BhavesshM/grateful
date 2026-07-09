// Renderer wrapper. Phase 4+ features import `api` from here instead of
// reaching into `window.api` directly — keeps the coupling to Electron
// internals visible in one file and gives us a place to add
// react-query hooks or error interceptors later.
//
// The type comes for free from src/preload/index.d.ts, which declares
// `interface Window { api: Api }` (where Api = ApiContract).
export const api = window.api
