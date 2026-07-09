# Grateful — Project Plan & Findings

Everything needed to build **Grateful**, a calm, beautiful, local-first gratitude journaling desktop app. This folder is a complete handoff: a coding agent (or developer) can read these documents and build the whole application, matching the attached wireframes.

## What's in this folder

| File | What it is |
|---|---|
| `00-README.md` | This index. |
| `CLAUDE.md` | Build-agent brief — read this first if you're the one building. |
| `01-PRD.md` | Product requirements: vision, features, lean MVP, roadmap. |
| `02-Architecture.md` | Tech stack (Electron + all-TypeScript), data model, IPC design, distribution. |
| `04-BUILD-PLAN.md` | Step-by-step build plan in 10 phases, with the streak algorithm and seed prompts. |
| `design/03-Design-Spec.md` | Design tokens: colors, typography, spacing, components, motion. |
| `design/wireframes.html` | High-fidelity clickable wireframes — the visual target. Open in a browser. |

## The product in one line
*The two-minute daily habit that trains your brain toward gratitude* — open the app, write three things you're grateful for, keep your streak, feel a little lighter.

## Key decisions locked
- **Audience:** personal-first, gratitude & positivity focus, lean MVP.
- **Stack:** Electron + React + TypeScript + Tailwind (front) and Node + TypeScript + SQLite/Drizzle (back). **No Rust.**
- **Open-source:** MIT, one-command dev setup, cross-platform installers built by CI.
- **End-user experience:** download a `.dmg`/`.exe`/`.AppImage` and it just works — no terminal.

## How to start building
1. Read `CLAUDE.md`, then `01` → `02` → `03` → `04`.
2. Open `design/wireframes.html` to see the target.
3. Follow `04-BUILD-PLAN.md` phase by phase.

## Status
Planning complete. Ready for implementation (Phase 1: scaffold).
