import { ipcMain } from 'electron'
import type { ApiContract } from '../shared/types'
import { IPC_CHANNELS } from '../shared/types'
import {
  completeEntry,
  getEntry,
  getToday,
  listEntries,
  saveEntry,
  searchEntries,
} from './services/entries'
import { exportJournal } from './services/export'
import { getDailyPrompt } from './services/prompts'
import { rearm } from './services/reminder'
import { getSettings, updateSettings } from './services/settings'
import { getHeatmap, getStats, getStreak } from './services/streaks'

// The handlers object satisfies ApiContract, which forces every method on the
// contract to be wired — TypeScript catches drift at compile time.
const handlers: ApiContract = {
  getToday: () => getToday(),
  getEntry: (date) => getEntry(date),
  listEntries: (limit, offset) => listEntries(limit, offset),
  saveEntry: (input) => saveEntry(input),
  completeEntry: (id) => completeEntry(id),
  searchEntries: (query) => searchEntries(query),
  getStreak: () => getStreak(),
  getHeatmap: (range) => Promise.resolve(getHeatmap(range)),
  getStats: () => getStats(),
  getDailyPrompt: () => getDailyPrompt(),
  getSettings: () => getSettings(),
  updateSettings: async (input) => {
    const result = await updateSettings(input)
    // Re-arm if any reminder-relevant setting changed.
    if (input.reminderEnabled !== undefined || input.reminderTime !== undefined) {
      void rearm()
    }
    return result
  },
  exportJournal: (format) => exportJournal(format),
}

export function registerIpcHandlers(): void {
  for (const [name, channel] of Object.entries(IPC_CHANNELS) as [keyof ApiContract, string][]) {
    const fn = handlers[name] as (...args: unknown[]) => Promise<unknown>
    ipcMain.handle(channel, (_event, ...args) => fn(...args))
  }
}
