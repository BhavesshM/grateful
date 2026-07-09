# CLAUDE.md — Build Agent Brief

You are building **Grateful**, a calm, beautiful, local-first gratitude journaling desktop app. This folder contains the complete product and technical plan. Read everything here before writing code, then build it phase by phase.

## Read these first (in order)
1. `01-PRD.md` — the product: vision, features, MVP scope, what's deliberately cut.
2. `02-Architecture.md` — the tech stack and why, data model, IPC seam, repo structure, distribution.
3. `design/03-Design-Spec.md` — exact colors, typography, spacing, components, motion.
4. `design/wireframes.html` — the visual target. Open it in a browser and match it.
5. `04-BUILD-PLAN.md` — the step-by-step build phases. Follow them in order.

## Non-negotiables
- **Stack:** Electron + electron-vite + React + TypeScript + Tailwind (renderer); Node + TypeScript (main); SQLite via `better-sqlite3` + Drizzle ORM; `electron-builder` for installers. **No Rust. No cloud. No accounts.**
- **Local-first & offline.** SQLite file in `app.getPath('userData')`.
- **IPC boundary is sacred.** Renderer never runs SQL or imports Node — everything goes through `window.api.*` via the preload `contextBridge`. Shared types in `src/shared/types.ts`.
- **Security:** `contextIsolation: true`, `nodeIntegration: false`. Validate IPC inputs.
- **Match the wireframes** using the design tokens. **Dark theme is default.**
- **Streaks are computed, not stored** (see Build Plan Appendix B). Unit-test the streak logic.
- **Open-source ready:** MIT license, `npm install && npm run dev` must just work, cross-platform CI builds installers.

## How to work
- Build in the phase order from `04-BUILD-PLAN.md`. Hit each phase's "Done when" before moving on.
- Commit after each phase with a clear message.
- When a design detail is ambiguous, open `design/wireframes.html` and match it.
- Keep the app calm: subtle motion, generous whitespace, warm tone, no guilt-based nudges.

## Definition of done
See `04-BUILD-PLAN.md` Appendix C.
