// The single source of truth for the IPC contract between main and renderer.
// Imported by src/main/services/*, src/main/ipc.ts, src/preload/index.ts, and
// src/renderer/src/lib/api.ts. Do not duplicate these types elsewhere.

export type EntryFormat = 'gratitude' | 'freeform'
export type Mood = 'calm' | 'grateful' | 'happy' | 'tired' | 'anxious'
export type Theme = 'dark' | 'light'
export type ExportFormat = 'markdown' | 'txt' | 'pdf'

export interface GratitudeLine {
  position: number
  text: string
}

export interface Entry {
  id: string
  entryDate: string       // 'YYYY-MM-DD' local date
  format: EntryFormat
  mood: Mood | null
  body: string
  createdAt: string       // ISO 8601
  updatedAt: string       // ISO 8601
  completedAt: string | null
  lines: GratitudeLine[]
}

// Everything the renderer can change in a save. id + entryDate identify the row.
export interface EntryInput {
  id: string
  format?: EntryFormat
  mood?: Mood | null
  body?: string
  lines?: GratitudeLine[]
}

export interface EntrySummary {
  id: string
  entryDate: string
  mood: Mood | null
  preview: string          // first non-empty line or body slice
  completedAt: string | null
}

export interface StreakInfo {
  current: number
  longest: number
  graceUsed: boolean       // has the current run consumed its grace day?
}

export interface HeatmapRange {
  from: string             // 'YYYY-MM-DD' inclusive
  to: string               // 'YYYY-MM-DD' inclusive
}

export interface DayCount {
  date: string             // 'YYYY-MM-DD'
  count: 0 | 1             // completed or not (MVP has 1 entry/day)
}

export interface Stats {
  totalEntries: number
  currentStreak: number
  longestStreak: number
  topMood: Mood | null
}

export interface Prompt {
  id: string
  text: string
  category: string
  active: boolean
}

export interface Settings {
  id: 1
  reminderEnabled: boolean
  reminderTime: string     // 'HH:MM' 24h
  graceDayEnabled: boolean
  defaultFormat: EntryFormat
  theme: Theme
}

export type SettingsInput = Partial<Omit<Settings, 'id'>>

export interface CompleteEntryResult {
  entry: Entry
  streak: StreakInfo
}

// The IPC contract. Every method here is exposed on window.api and backed by
// an ipcMain.handle registration + a service function. Adding a method here
// forces (via TS) the preload and ipc handler layers to stay in sync.
export interface ApiContract {
  getToday(): Promise<Entry>
  getEntry(date: string): Promise<Entry | null>
  listEntries(limit: number, offset: number): Promise<EntrySummary[]>
  saveEntry(input: EntryInput): Promise<Entry>
  completeEntry(id: string): Promise<CompleteEntryResult>
  searchEntries(query: string): Promise<EntrySummary[]>
  getStreak(): Promise<StreakInfo>
  getHeatmap(range: HeatmapRange): Promise<DayCount[]>
  getStats(): Promise<Stats>
  getDailyPrompt(): Promise<Prompt>
  getSettings(): Promise<Settings>
  updateSettings(input: SettingsInput): Promise<Settings>
  exportJournal(format: ExportFormat): Promise<string | null>
}

// Channel names — kept close to the contract for grep-ability. The keys of
// this object must match ApiContract method names exactly.
export const IPC_CHANNELS = {
  getToday: 'api:getToday',
  getEntry: 'api:getEntry',
  listEntries: 'api:listEntries',
  saveEntry: 'api:saveEntry',
  completeEntry: 'api:completeEntry',
  searchEntries: 'api:searchEntries',
  getStreak: 'api:getStreak',
  getHeatmap: 'api:getHeatmap',
  getStats: 'api:getStats',
  getDailyPrompt: 'api:getDailyPrompt',
  getSettings: 'api:getSettings',
  updateSettings: 'api:updateSettings',
  exportJournal: 'api:exportJournal',
} as const satisfies Record<keyof ApiContract, string>

export type ApiChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
