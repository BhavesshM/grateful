# Gratitude Journal — Master Build Plan

*A step-by-step plan for a coding agent (or developer) to build the entire application from an empty folder to a downloadable, open-source desktop app. Follow the phases in order. Each phase has a clear goal and a "done when" checkpoint.*

**Read first:** `01-PRD.md` (what & why), `02-Architecture.md` (tech decisions), `design/03-Design-Spec.md` (tokens), and open `design/wireframes.html` (the visual target).

---

## 0. Ground rules for the build

- **Stack:** Electron + electron-vite + React + TypeScript + Tailwind CSS (renderer); Node + TypeScript (main process); SQLite via `better-sqlite3` with Drizzle ORM; `electron-builder` for packaging. **No Rust, no cloud, no accounts.**
- **Local-first:** the database is a single SQLite file in the OS app-data dir (`app.getPath('userData')`). Works fully offline.
- **The IPC seam is sacred:** the renderer never imports Node or runs SQL. All backend access goes through `window.api.*`, exposed by the preload via `contextBridge`. Shared types live in `src/shared/types.ts` and are imported by both sides.
- **Security:** `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` where feasible. Validate all IPC inputs in the main process.
- **Match the wireframes** pixel-for-intent using the design tokens. Dark theme is default.
- **Commit after each phase** with a clear message. Keep PRs/commits small.

---

## Phase 1 — Scaffold & skeleton

**Goal:** a running empty Electron window with the full toolchain wired up.

1. Initialize the project with electron-vite (React + TS template).
2. Add Tailwind CSS; configure `tailwind.config` to expose the design tokens (colors, fonts, radii) from `03-Design-Spec.md`. Wire dark/light via `data-theme` on `<html>` + CSS variables.
3. Add dependencies: `better-sqlite3`, `drizzle-orm`, `drizzle-kit`, `zustand`, `@tanstack/react-query`, `uuid`, `lucide-react`, `date-fns`.
4. Configure the three entry points: `src/main/index.ts`, `src/preload/index.ts`, `src/renderer/`.
5. Set the BrowserWindow with secure defaults (see Ground rules) and a frameless-or-standard chrome decision (standard is fine for MVP).
6. Add `electron-builder` config targeting mac (`dmg`), win (`nsis`), linux (`AppImage`).

**Done when:** `npm run dev` opens a window rendering a "Hello" React screen with Tailwind styles and theme variables applied.

---

## Phase 2 — Data layer & migrations

**Goal:** a working local database with schema and seed data.

1. Create `src/main/db/client.ts`: open `better-sqlite3` at `userData/journal.db`, enable WAL mode, init Drizzle.
2. Create `src/main/db/schema.ts` implementing the four tables from `02-Architecture.md` §5: `entries`, `gratitude_lines`, `prompts`, `settings`. Use UUID text PKs; unique index on `entries.entry_date`.
3. Set up `drizzle-kit` migrations in `src/main/db/migrations/`; add `npm run db:generate` and `npm run db:migrate`. Run migrations automatically on app startup.
4. Seed on first run: insert the default `settings` row (id=1) and a set of ~30 gratitude prompts (write warm, varied prompts — see Appendix A).

**Done when:** app launches, DB file is created, migrations applied, settings + prompts seeded. Verify with a quick query log.

---

## Phase 3 — Backend services & IPC (all TypeScript)

**Goal:** the full typed API surface implemented and callable from the renderer.

1. Implement services in `src/main/services/`:
   - `entries.ts`: `getToday` (upsert today's row + 3 empty lines if new), `getEntry(date)`, `listEntries(limit, offset)`, `saveEntry(input)`, `completeEntry(id)`, `searchEntries(query)`.
   - `streaks.ts`: `getStreak()` (see Appendix B for the exact algorithm incl. grace day), `getHeatmap(range)`, `getStats()`.
   - `prompts.ts`: `getDailyPrompt()` — deterministic pick by date so it's stable across a day, rotating daily.
   - `settings.ts`: `getSettings()`, `updateSettings(input)`.
   - `export.ts`: `exportJournal(format)` — Markdown & TXT for MVP (PDF later). Use a native save dialog.
2. Register all handlers in `src/main/ipc.ts` via `ipcMain.handle`. Validate inputs.
3. Expose them in `src/preload/index.ts` via `contextBridge.exposeInMainWorld('api', {...})`.
4. Define matching types in `src/shared/types.ts` (Entry, EntryInput, EntrySummary, StreakInfo, DayCount, Stats, Prompt, Settings, SettingsInput).
5. Add a thin renderer wrapper `src/renderer/lib/api.ts` that re-exports `window.api` with types.

**Done when:** from the renderer devtools, `window.api.getToday()` returns a valid entry, and all methods are callable and typed.

---

## Phase 4 — Today screen (the core loop)

**Goal:** the complete write → save → complete loop. This is the product.

1. Build the app shell: left rail (brand, nav, streak card, theme toggle) + routed main area. Use the design tokens; match the wireframe.
2. Today screen:
   - Header: weekday eyebrow + serif date (via `date-fns`).
   - Daily prompt banner (dismissible, from `getDailyPrompt`).
   - Mood row (5 chips, single-select, optional).
   - Three gratitude line inputs (serif), numbered.
   - Freeform toggle (switches `format` to `freeform`, shows a textarea instead of lines).
   - **Autosave:** debounce input ~600ms → `saveEntry`. Show the "Saved automatically" indicator.
   - "Complete today" button → `completeEntry` → fire the reward toast + bump the rail streak number.
3. Wire theme toggle (persist choice to `settings.theme`).
4. Use react-query for fetching/caching; invalidate on mutations.

**Done when:** you can open the app, write three lines, pick a mood, see autosave, complete the day, and watch the streak increment with the toast — persisting across app restarts.

---

## Phase 5 — Timeline & search

**Goal:** browse and search past entries.

1. Timeline screen: reverse-chronological cards (date, mood emoji, one-line preview) from `listEntries` with pagination/infinite scroll.
2. Clicking a card opens the full entry (read-only, with an edit affordance that reuses the Today editor components for the given date).
3. Search box → `searchEntries` (matches gratitude lines + freeform body). Debounced.

**Done when:** past entries appear, open, are editable, and search returns correct matches.

---

## Phase 6 — Calendar & insights

**Goal:** make consistency visible.

1. Calendar screen: GitHub-style heatmap from `getHeatmap` (4 intensity levels), grouped by month, with legend.
2. Stats row from `getStats`: current streak, longest streak, total entries, top mood.

**Done when:** the heatmap reflects real completed days and stats are accurate.

---

## Phase 7 — Settings & reminders

**Goal:** preferences + the gentle daily nudge.

1. Settings screen matching the wireframe: reminder on/off, reminder time, grace-day on/off, default format, appearance, export, storage (local-only, read-only info).
2. Persist via `updateSettings`.
3. Reminder scheduler in main process: at `reminder_time`, if today has no `completed_at`, fire a native `Notification` with warm copy (e.g. "A quiet minute for today?"). Never guilt-based. Re-arm daily.
4. Export wired to `exportJournal` (Markdown + TXT).

**Done when:** toggles persist, a scheduled local notification fires correctly, and export produces a file.

---

## Phase 8 — Polish

**Goal:** make it feel like a premium product.

1. Micro-interactions from the design spec (screen fades, button press, card hover, toast easing).
2. Onboarding-as-first-entry: on empty DB, land on Today with a gentle first-time prompt instead of a tour.
3. Empty states for Timeline/Calendar that guide the next action.
4. `prefers-reduced-motion` support; full keyboard navigation; visible focus rings.
5. App icon, name ("Grateful"), window title, about panel.
6. Light-mode pass to ensure contrast/AA.

**Done when:** the app matches the wireframes and feels calm, responsive, and finished.

---

## Phase 9 — Packaging & distribution (download-and-run)

**Goal:** installers anyone can download and open.

1. Finalize `electron-builder` config; ensure `better-sqlite3` native module is rebuilt for each target (electron-builder handles this; verify).
2. Produce local builds: `.dmg` (mac), `.exe` (win), `.AppImage` (linux). Smoke-test each.
3. Add GitHub Actions release workflow: on tag push, build all three on their native runners and attach to a GitHub Release.
4. (Optional/later) Code signing (Apple notarization, Windows cert) + `electron-updater` auto-update.

**Done when:** a tagged release produces downloadable installers that launch on a clean machine with no terminal or Node.

---

## Phase 10 — Open-source readiness

**Goal:** a repo anyone can clone and contribute to.

1. `README.md`: screenshots, philosophy, feature list, quick start (`npm install && npm run dev`), download links.
2. `CONTRIBUTING.md`: setup, code style (ESLint + Prettier), commit conventions, PR process.
3. `LICENSE`: **MIT**.
4. ESLint + Prettier + a `typecheck` script; a minimal test setup (Vitest) with unit tests for `streaks.ts` (critical logic).
5. Label some "good first issue"s (e.g., new prompt packs, new themes).

**Done when:** a new contributor can clone, install, run, and open a PR without help.

---

## Appendix A — Seed prompts (starter set, expand freely)

Warm, specific, gratitude-oriented. Examples:
"Who or what made your day a little easier today?" · "What's something small you almost didn't notice, but were glad happened?" · "Who are you grateful to have in your life right now?" · "What's something your body let you do today?" · "What made you smile, even briefly?" · "What's a comfort you often take for granted?" · "Who helped you recently — did you thank them?" · "What went better than you expected today?" · "What's something beautiful you saw today?" · "What are you looking forward to?" (Aim for ~30; keep them gentle, never demanding.)

## Appendix B — Streak algorithm (exact rules)

- A day "counts" only if its entry has a non-null `completed_at`.
- **Current streak:** count consecutive completed days ending today (or yesterday if today isn't done yet — don't penalize before the day ends).
- **Grace day (if enabled in settings):** a single missed day inside a run does NOT reset the streak — it's forgiven once per streak. A second consecutive miss breaks it. Track whether the grace has been used in the current run.
- **Longest streak:** max run length ever, applying the same grace rule.
- Compute over the `entries` table (dates only). Do NOT store a counter — derive it every time. It's cheap.
- Unit-test this thoroughly (empty history, single day, gaps, grace used/not used, timezone/local-date correctness).

## Appendix C — Definition of done (whole app)

Opens straight to today's entry · write + mood + autosave + complete works and persists · streak with grace day is correct · timeline + search work · calendar heatmap + stats accurate · settings persist · gentle reminder fires · export works · matches wireframes in both themes · installers build via CI · repo has README/CONTRIBUTING/LICENSE + passing typecheck & streak tests.
