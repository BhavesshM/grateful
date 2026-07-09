# Contributing to Grateful

Thanks for considering a contribution. Grateful is small on purpose — please read this before opening a PR.

## Ground rules

1. **Local-first, forever.** No cloud sync, no accounts, no telemetry. If a feature requires a network call, it probably doesn't belong here.
2. **The IPC seam is sacred.** The renderer never imports Node and never runs SQL. Everything goes through `window.api.*`. If you need new data, add it to `src/shared/types.ts::ApiContract`, implement it as a service in `src/main/services/`, and register it in `src/main/ipc.ts`. TypeScript will tell you if you missed a layer.
3. **Match the design language.** Calm, warm, generous whitespace, no guilt. Use the design tokens (`src/renderer/src/assets/tokens.css`) — no hardcoded hex codes. Both themes must pass a contrast eyeball test.
4. **Streaks are computed, not stored.** Never persist a streak counter. Any change to streak logic must come with unit tests in `src/main/services/__tests__/streaks.test.ts`.

## Setup

Requires Node 20+.

```bash
git clone <your-fork>
cd Journal
npm install
npm run dev
```

The database lives at `~/Library/Application Support/Grateful/journal.db` on macOS (`%APPDATA%\Grateful\journal.db` on Windows). Deleting it gives you a fresh onboarding state.

## Before opening a PR

Run all of these locally:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

If your change affects the UI, also run `npm run dev` and check both dark and light themes.

## Commit style

Short, conventional-ish. Prefix with `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `polish:`. Wrap the body at ~72 chars. Explain **why** more than **what** — the diff already shows what changed.

Example:

```
feat(timeline): infinite scroll instead of Load more

The Load more button broke reading flow — users would scroll to the
bottom, then have to reach for the mouse. IntersectionObserver-based
scroll keeps the calm feel.
```

## Areas we'd love help with

- **New prompts.** Add warm, specific, gratitude-oriented ones to `src/main/db/seed-data.ts`. Aim for calm, never demanding.
- **App icon.** Currently the Electron default. A tasteful custom icon in `build/icon.icns` + `build/icon.ico` would be lovely.
- **New themes / accent colors.** Add a value to the `Theme` type in `src/shared/types.ts`, wire it into `tokens.css` as a `[data-theme='name']` block, and add the option to the Settings appearance select.
- **Keyboard shortcuts.** `Cmd/Ctrl+Enter` already completes Today. Timeline navigation, mood selection, and search-focus shortcuts are all fair game.
- **Accessibility.** Focus rings exist; screen-reader labels could be more thorough.

## Areas we'd like to keep out (for now)

- **Cloud sync of any flavor.** The value proposition is local-only.
- **Accounts, login, "your data safe in our cloud".** Same reason.
- **Analytics, crash reporting, telemetry.** No.
- **Ads, in-app purchases, subscription tiers.** Grateful is free and MIT.
- **Guilt-based nudges.** "You broke your streak" — no. Grace day forgives one miss. The reminder never scolds.
- **Feature creep beyond journaling.** Not a todo app, not a habit tracker with 30 metrics, not a mood-analytics dashboard. Three lines a day.

## Reporting a bug

Open an issue with:

1. What you did
2. What you expected
3. What happened instead
4. OS + version, Grateful version (About panel)

If it's a crash, the DevTools console output (View → Toggle Developer Tools) usually has the stack trace.

## License

By contributing, you agree your work is licensed under the [MIT License](./LICENSE).
