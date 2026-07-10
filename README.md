# Grateful

A calm, beautiful, local-first gratitude journaling desktop app.

Three quiet lines a day. Your data stays on your machine.

![Today screen](docs/screenshots/today-dark.png)

## Why

Most journaling apps want a subscription, a cloud sync, and your attention. Grateful wants three lines. Everything lives in a single SQLite file on your computer — no accounts, no telemetry, no cloud, no lock-in.

## Features

- **Three-line gratitude** — the default writing surface, numbered and serif, deliberately small
- **Freeform mode** — switch to a plain textarea when three lines aren't the right shape
- **Autosave** — 600ms after you stop typing; no save button
- **Streaks with grace** — one missed day per streak is forgiven (toggleable)
- **Timeline + search** — reverse-chronological entries with debounced full-text search
- **Consistency calendar** — three-month heatmap of days you showed up
- **Gentle reminders** — one native notification per day at your chosen time, only if today isn't already done
- **Export** — Markdown or plain text, always yours
- **Dark & light themes** — dark is default; both hand-tuned for contrast
- **Local-first** — everything in `~/Library/Application Support/Grateful/journal.db` (or the platform equivalent)

## A look inside

| | |
|---|---|
| ![Timeline](docs/screenshots/timeline-dark.png) | ![Calendar](docs/screenshots/calendar-dark.png) |
| **Timeline** — every day you showed up, searchable. | **Consistency** — a heatmap of the days you noticed something. |
| ![Settings](docs/screenshots/settings-dark.png) | ![Light theme](docs/screenshots/today-light.png) |
| **Settings** — small, calm choices. Nothing shouts. | **Light theme** — hand-tuned warm cream, for daylight writing. |

## Download

Grab an installer from the [Releases page](../../releases):

- **macOS**: `Grateful-<version>-mac-arm64.dmg` (Apple Silicon) or `-mac-x64.dmg` (Intel)
- **Windows**: `Grateful-<version>-win-x64-setup.exe`

### First-run: the app isn't code-signed yet

Grateful is free, MIT-licensed, and shipped by one person. Apple's developer program costs \$99/year — until Grateful earns that, macOS and Windows will each show a scary-sounding warning on first launch. The app is fine; both OSes are just being cautious about anything downloaded from the internet without a paid certificate. One-time setup:

#### macOS

Recent macOS versions (Sonoma+) refuse to open unsigned apps with the classic "damaged and can't be opened — move to Trash" dialog. That is a lie — the app is not damaged. Fix it once from Terminal:

```bash
# After downloading, before double-clicking the DMG:
xattr -cr ~/Downloads/Grateful-*.dmg

# Open the DMG, drag Grateful to /Applications, then:
xattr -cr /Applications/Grateful.app
open /Applications/Grateful.app
```

`xattr -cr` strips the "quarantine" flag macOS attaches to anything from a browser. This is the standard workaround for unsigned open-source Mac apps (Homebrew Cask does the same for many). Once opened successfully, macOS remembers and you won't see the warning again.

If you already saw "moved to Trash," restore it from Trash first (`Cmd+Delete` → "Put Back"), then run the commands above.

#### Windows

Double-click the installer. SmartScreen will show a blue "Windows protected your PC" dialog:

1. Click **More info**.
2. Click **Run anyway** at the bottom.
3. Complete the installer normally.

Same reason as macOS — no code-signing certificate. Once installed, no warnings after.

## Run from source

Requires Node 20+.

```bash
npm install
npm run dev
```

That's it. No env vars, no external services, no accounts.

## Build installers locally

```bash
npm run pack:mac   # → dist/Grateful-<version>-mac-{x64,arm64}.dmg
npm run pack:win   # only works on a Windows machine
```

## Project structure

```
src/
  main/                Node/Electron main process — the ONLY code that
                       touches SQLite or the filesystem
    db/                Drizzle schema, migrations, seed
    services/          entries, streaks, prompts, settings, export, reminder
    ipc.ts             registers ipcMain.handle for every ApiContract method
    index.ts           BrowserWindow + app lifecycle
  preload/             contextBridge — exposes typed window.api
  renderer/            React app (never imports Node, never runs SQL)
    src/features/      today, timeline, calendar, settings
    src/shell/         Rail, RouteSwitch, layout
    src/ui/            Button, Chip primitives
  shared/types.ts      The IPC contract — one source of truth for main,
                       preload, and renderer
```

## The architecture in one paragraph

The renderer is a normal React app. It never imports Node modules and never touches the database. Everything goes through `window.api.*`, a `contextBridge`-exposed object built from `src/shared/types.ts::ApiContract`. The main process registers one `ipcMain.handle` per method in that contract; TypeScript enforces that the three layers (contract, main handlers, preload proxy) stay in lockstep — add a method to the contract and it fails to compile until all three are updated. Data lives in a single SQLite file (via `better-sqlite3` + Drizzle) in the OS's per-user app-data directory.

## Streak algorithm

Streaks are **computed on read**, never stored. `src/main/services/streaks.ts::computeStreak` walks backward from today (or yesterday if today isn't yet done — the day isn't over) and counts consecutive completed days. When grace mode is on, one missed day per run is forgiven; a second consecutive miss ends the run. Longest streak walks ascending with the same rule. Fully unit-tested in `streaks.test.ts` — 17 tests covering empty history, gaps, grace used/unused, month boundaries, and order-independence.

## Scripts

```
npm run dev          Development mode
npm run build        Typecheck + production build (to out/)
npm run typecheck    tsc --noEmit for both main and renderer
npm run lint         ESLint
npm run test         Vitest — services + streak algorithm
npm run pack:mac     Build Mac installers into dist/
npm run pack:win     Build Windows installer (Windows only)
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md). Good first issues include:

- New gratitude prompts (`src/main/db/seed-data.ts`)
- Additional themes / accent color options
- Keyboard shortcuts
- App icon design (currently the default Electron icon)

## License

[MIT](./LICENSE)
