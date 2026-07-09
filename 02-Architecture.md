# Gratitude Journal — Architecture & Tech Stack (v0.2)

*All-TypeScript, zero-Rust, built to be open-sourced. Optimized so anyone can clone, `npm install`, `npm run dev`, and contribute.*

---

## 1. Guiding constraints (what drives every decision)

- **One language, everywhere.** TypeScript in the UI, TypeScript in the backend. A contributor only needs to know one language and one toolchain (Node).
- **Lowest possible barrier to contribute.** `git clone → npm install → npm run dev` should just work on macOS/Windows/Linux. No Rust, no Go, no native build headaches.
- **Local-first.** No server, no account, works fully offline. The database is a single file on the user's machine.
- **Maintainable & scalable.** Clear layering, typed end-to-end, boring well-supported libraries with big communities.
- **A clean seam for later.** Sync, AI, and mobile come in Phase 3–4. The data layer is designed so they slot in without a rewrite.

---

## 2. Recommended stack (the short version)

| Layer | Choice | Why |
|---|---|---|
| Shell | **Electron** | Pure JS/TS front and back, zero Rust, the most familiar desktop setup for contributors. |
| Scaffold / bundler | **electron-vite** | Fast dev, HMR, sensible defaults for main/preload/renderer. |
| Frontend | **React + TypeScript** | Biggest ecosystem, easiest to get help for, most contributors know it. |
| Styling | **Tailwind CSS** | Matches the wireframes, fast to iterate, no separate CSS files to maintain. |
| UI state | **Zustand** | Tiny, no boilerplate. |
| Data fetching/cache | **@tanstack/react-query** | Caches IPC results, handles loading/refetch cleanly. |
| Backend (main process) | **Node + TypeScript** | All logic (DB, streaks, export) runs here in TS. |
| Database | **SQLite** via **better-sqlite3** | Fast, synchronous, single-file, dead simple. The standard for local Electron apps. |
| DB access / schema | **Drizzle ORM** | TypeScript-first, type-safe queries, built-in migrations. Scales cleanly and stays readable. |
| Packaging | **electron-builder** | One config to produce installers for macOS/Windows/Linux. |

Everything above is TypeScript or config. No compiled language a contributor has to learn.

---

## 3. Why Electron here (and honest trade-offs)

Electron bundles a Chromium engine + Node runtime with your app. For an open-source project prioritizing contribution, that's the right call:

- **Single language & toolchain.** The renderer (UI) and the main process (backend) are both TypeScript. A contributor who knows web dev can work on any part of the app immediately.
- **Huge ecosystem.** Nearly every problem you'll hit has a documented answer. Slack, VS Code, Notion, Obsidian all ship on Electron.
- **Great native integration in JS.** Notifications, tray, auto-update, file dialogs, menus — all available from Node/TS.
- **Trivial local DB.** `better-sqlite3` runs in the main process; no server, no async ceremony.

**The trade-offs, stated plainly:**
- **Bigger apps (~120–180MB)** and higher RAM than Tauri. For a journaling app used a few minutes a day, this is acceptable.
- **`better-sqlite3` is a native module**, so it needs to be rebuilt per platform. electron-builder + electron-rebuild handle this automatically, and CI produces the installers — so contributors developing on their own OS won't feel it.

If app size ever becomes the top priority over contributor reach, Tauri (with all logic in TS via its SQL plugin) is the fallback — but it reintroduces the Rust toolchain requirement, which cuts against your "easy contribution first" goal.

---

## 4. How the pieces talk (the architecture seam)

Electron has two worlds: the **renderer** (your React UI, sandboxed) and the **main process** (Node, full system access). They communicate over **IPC**, exposed safely through a **preload** bridge. This is the single most important boundary in the app.

```
┌─────────────────────────────┐        ┌──────────────────────────────┐
│  RENDERER (React + TS)       │        │  MAIN PROCESS (Node + TS)     │
│  - screens, components       │        │  - services (business logic)  │
│  - calls window.api.*()      │◄──────►│  - Drizzle + better-sqlite3   │
│  - never touches the DB      │  IPC   │  - streaks, export, reminders │
└─────────────────────────────┘        └──────────────────────────────┘
              ▲                                        │
              │        preload.ts (contextBridge)      │
              └── exposes a typed, allow-listed API ───┘
```

**Rules that keep it maintainable:**
- `contextIsolation: true`, `nodeIntegration: false` — the renderer can't touch Node directly (security + clarity).
- The preload exposes exactly one typed object, `window.api`, with named methods. Nothing else crosses the boundary.
- Shared TypeScript types live in one place and are imported by both sides, so the contract is type-checked end to end.

---

## 5. Data model

Local SQLite, defined in Drizzle schema (shown here as the equivalent SQL for clarity). Every table maps to something in the wireframes.

```sql
-- One row per journal entry (usually one per day)
CREATE TABLE entries (
    id            TEXT PRIMARY KEY,           -- UUID
    entry_date    TEXT NOT NULL UNIQUE,       -- 'YYYY-MM-DD' (local date)
    format        TEXT NOT NULL DEFAULT 'gratitude', -- 'gratitude' | 'freeform'
    mood          TEXT,                        -- 'calm'|'grateful'|'happy'|'tired'|'anxious'|NULL
    body          TEXT NOT NULL DEFAULT '',    -- used when format='freeform'
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL,
    completed_at  TEXT                          -- set on "Complete today"; NULL = draft
);

-- The gratitude lines tied to an entry
CREATE TABLE gratitude_lines (
    id         TEXT PRIMARY KEY,
    entry_id   TEXT NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
    position   INTEGER NOT NULL,               -- 1,2,3...
    text       TEXT NOT NULL DEFAULT ''
);
CREATE INDEX idx_lines_entry ON gratitude_lines(entry_id);

-- Rotating daily prompts (shipped with sensible defaults)
CREATE TABLE prompts (
    id       TEXT PRIMARY KEY,
    text     TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'gratitude',
    active   INTEGER NOT NULL DEFAULT 1
);

-- Single-row app settings (id always = 1)
CREATE TABLE settings (
    id                 INTEGER PRIMARY KEY CHECK (id = 1),
    reminder_enabled   INTEGER NOT NULL DEFAULT 1,
    reminder_time      TEXT NOT NULL DEFAULT '21:00',
    grace_day_enabled  INTEGER NOT NULL DEFAULT 1,
    default_format     TEXT NOT NULL DEFAULT 'gratitude',
    theme              TEXT NOT NULL DEFAULT 'dark'
);
```

### Design notes
- **Streaks are computed, not stored** — derived from `entries.completed_at` + the grace-day rule. Avoids the classic counter-drift bug. Cheap over a few hundred rows.
- **`entry_date` is unique** so "today" always resolves to one entry; opening the app upserts today's row.
- **Gratitude lines in their own table** so line count can vary later and lines are searchable individually.
- **UUID primary keys** so a future sync/merge across devices never collides.
- **Drizzle migrations** are versioned SQL files checked into the repo — contributors run `npm run db:migrate` and get the exact schema.

---

## 6. Backend logic (main process, all TypeScript)

The renderer never runs SQL. It calls a small, typed API. Each method is an IPC handler backed by a service function:

```ts
// window.api.* (mirrored by ipcMain handlers)
getToday(): Promise<Entry>                 // upserts today's row, returns it + lines
getEntry(date: string): Promise<Entry>
listEntries(limit, offset): Promise<EntrySummary[]>
saveEntry(input: EntryInput): Promise<Entry>   // autosave; debounced in the UI
completeEntry(id: string): Promise<{ entry: Entry; streak: StreakInfo }>
searchEntries(query: string): Promise<EntrySummary[]>

getStreak(): Promise<StreakInfo>           // current, longest, grace status
getHeatmap(range): Promise<DayCount[]>
getStats(): Promise<Stats>                 // totals, top mood

getDailyPrompt(): Promise<Prompt>
getSettings(): Promise<Settings>
updateSettings(input: SettingsInput): Promise<Settings>

exportJournal(format: 'markdown'|'txt'|'pdf'): Promise<string>  // returns file path
```

**Where logic lives:** streak calculation, grace-day rule, prompt rotation, and export formatting all live in `main/services/*` as plain, unit-testable TypeScript functions. The UI stays a thin view layer.

**Reminders:** an in-app scheduler checks `reminder_time` and fires a native `Notification` if today has no `completed_at`. Warm wording, never guilt-based.

---

## 7. Repository structure (open-source ready)

```
gratitude-journal/
├─ src/
│  ├─ main/                     # Node/TS backend
│  │  ├─ index.ts               # app lifecycle, window creation
│  │  ├─ ipc.ts                 # registers all ipcMain handlers
│  │  ├─ db/
│  │  │  ├─ schema.ts           # Drizzle schema
│  │  │  ├─ migrations/         # versioned SQL, checked in
│  │  │  └─ client.ts           # better-sqlite3 + drizzle init
│  │  └─ services/              # entries, streaks, prompts, export, reminders
│  ├─ preload/
│  │  └─ index.ts               # contextBridge → window.api (the ONE boundary)
│  ├─ renderer/                 # React app (mirrors the wireframes)
│  │  ├─ features/{today,timeline,calendar,settings}/
│  │  ├─ lib/api.ts             # thin typed wrapper over window.api
│  │  ├─ store/                 # Zustand
│  │  └─ ui/                    # Button, Card, Switch…
│  └─ shared/
│     └─ types.ts               # types imported by BOTH main and renderer
├─ electron-builder.yml
├─ electron.vite.config.ts
├─ README.md                    # screenshots, quick start, philosophy
├─ CONTRIBUTING.md              # how to run, code style, PR process
├─ LICENSE                      # MIT (permissive → maximizes adoption)
└─ .github/workflows/           # CI: lint, test, build installers per-OS
```

---

## 8. What makes it open-source friendly

- **MIT license** — permissive, lets anyone use, fork, and ship it.
- **One-command setup** — `npm install && npm run dev`. No extra language toolchains.
- **Cross-platform CI** — GitHub Actions builds macOS/Windows/Linux installers on every release, so contributors never hand-build binaries.
- **Typed end-to-end** — the `shared/types.ts` contract means contributors get autocomplete and compile errors instead of runtime surprises.
- **Clear docs** — README with screenshots + philosophy, CONTRIBUTING with setup and conventions, good first issues labeled.
- **Small, testable services** — business logic is plain TS functions, easy to unit-test and review.
- **No secrets, no server** — nothing to provision; a contributor's clone is a fully working app.

---

## 9. Distribution & release (download-and-run for end users)

There are two completely separate experiences, and it's worth keeping them distinct:

- **Contributors** clone the repo and run `npm install` / `npm run dev`. This is the only place commands exist.
- **End users** download a single installer and it just works — no Node, no terminal, no setup.

### What users download
`electron-builder` packages the app into native installers for each OS:

| OS | Artifact | User experience |
|---|---|---|
| macOS | `.dmg` | Open it, drag the app into Applications. Done. |
| Windows | `.exe` (NSIS installer) or portable `.exe` | Double-click, next → finish. Or run the portable file directly. |
| Linux | `.AppImage` (double-click to run) or `.deb` | No install needed for AppImage. |

### How the installers get made (no manual building)
The GitHub Actions CI builds all three installers automatically on every release and attaches them to the GitHub Releases page. You tag a version, click publish, and the downloads appear. Users go to Releases (or a simple landing page that links there), grab the file for their OS, and open it.

### Code signing (recommended, not required)
Unsigned apps still run, but the OS shows a one-time warning ("unidentified developer" on macOS, SmartScreen on Windows). To remove that friction:

- **macOS** — an Apple Developer account (~$99/yr) to sign + notarize. This also enables clean auto-updates.
- **Windows** — a code-signing certificate (annual cost varies).

Fine to skip for an early hobby release; add it once the app has real users who'd be spooked by the warning.

### Auto-update (add anytime)
With `electron-updater`, the app checks GitHub Releases on launch and updates itself silently in the background — users always end up on the latest version without re-downloading. Easiest to wire up once code signing is in place.

### Bottom line
You get both at once: a friendly **download-and-run** app for everyone, and an **open-source, easy-to-contribute** codebase for developers. Neither goal compromises the other.

---

## 10. Build order (maps to the PRD's lean MVP)

1. **Scaffold** — electron-vite + React + TS + Tailwind; better-sqlite3 + Drizzle; migrations for the four tables.
2. **Today loop** — `getToday` / `saveEntry` (debounced autosave) / `completeEntry`. This is the product.
3. **Streak engine** — `getStreak` with grace-day rule + the reward toast.
4. **Timeline + search.**
5. **Calendar heatmap + stats.**
6. **Settings + local reminder notification.**
7. **Export** (Markdown/TXT first; PDF later).
8. **Polish** — themes, micro-interactions, onboarding-as-first-entry.
9. **Open-source prep** — README, CONTRIBUTING, LICENSE, CI, first release.

---

## 11. Deliberately deferred

- No ORM beyond Drizzle; no heavy state library beyond Zustand.
- No cloud, auth, or telemetry in MVP.
- PDF export can wait behind TXT/Markdown.
- Sync/AI/mobile are Phase 3–4; UUID keys + the single IPC seam keep that door open.

---

*Next step options: (a) scaffold the actual Electron + React project so you can run `npm run dev`, or (b) write the detailed streak-logic + services spec.*
