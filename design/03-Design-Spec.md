# Gratitude Journal — Design Spec & Tokens

*The single source of truth for how the app looks and feels. Derived from `design/wireframes.html`. A build agent should translate these tokens into Tailwind theme config + CSS variables, and match the wireframes exactly.*

---

## 1. Design principles (recap)

- **Calm over busy** — generous whitespace, one thing on screen at a time.
- **Type is the hero** — a refined serif for the actual journaling, clean sans for UI chrome.
- **Warm, paper-like palette** — cream in light mode, deep charcoal in dark mode, a single soft peach accent.
- **Reward showing up** — subtle micro-interactions celebrate consistency, never performance.
- **Dark mode is the default** (evening journaling).

---

## 2. Color tokens

Implement as CSS variables switched by a `data-theme` attribute on `<html>` or `<body>`. Values are taken directly from the wireframes.

### Dark theme (default)
| Token | Value | Use |
|---|---|---|
| `--bg` | `#16151a` | App background |
| `--panel` | `#1d1c22` | Cards, inputs |
| `--panel-2` | `#26242c` | Secondary surfaces, hover |
| `--rail` | `#131217` | Left navigation rail |
| `--text` | `#ece8e1` | Primary text |
| `--text-dim` | `#a29c92` | Secondary text |
| `--text-faint` | `#6d675f` | Placeholders, hints |
| `--accent` | `#e8a87c` | Streak, highlights, primary button |
| `--accent-soft` | `rgba(232,168,124,0.14)` | Active nav, prompt background, selected mood |
| `--line` | `#2e2c34` | Borders, dividers |

### Light theme
| Token | Value | Use |
|---|---|---|
| `--bg` | `#f4efe6` | App background (warm cream) |
| `--panel` | `#fbf8f2` | Cards, inputs |
| `--panel-2` | `#f0ebe0` | Secondary surfaces, hover |
| `--rail` | `#ece5d7` | Left navigation rail |
| `--text` | `#2c2822` | Primary text |
| `--text-dim` | `#6f685d` | Secondary text |
| `--text-faint` | `#a89f90` | Placeholders, hints |
| `--accent` | `#c8794a` | Streak, highlights, primary button |
| `--accent-soft` | `rgba(200,121,74,0.12)` | Active nav, prompt background, selected mood |
| `--line` | `#e2dbcf` | Borders, dividers |

### Semantic
| Token | Value | Use |
|---|---|---|
| success dot | `#7bbf8a` | "Saved automatically" indicator |
| button text on accent | `#1a1206` | Text color inside the accent button |

---

## 3. Typography

| Role | Font stack | Notes |
|---|---|---|
| Serif (entries, dates, big numbers) | `'Georgia', 'Iowan Old Style', 'Times New Roman', serif` | The journaling voice. Consider bundling a nicer serif later (e.g. Newsreader, Lora). |
| Sans (UI chrome) | system stack: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` | Menus, labels, buttons. |

### Type scale (from wireframes)
| Element | Size | Weight | Family |
|---|---|---|---|
| Date headline (Today) | 30px | 500 | serif |
| Page headline | 26px | 500 | serif |
| Streak number (rail) | 26px | 700 | serif |
| Gratitude line input | 18px | 400 | serif |
| Prompt text | 15.5px | 400 italic | serif |
| Timeline body | 15.5px | 400 | serif |
| Nav item | 13.5px | 500 | sans |
| Body/secondary | 13–13.5px | 400–500 | sans |
| Eyebrow / labels | 11–12px, letter-spacing 1.4–1.6px, UPPERCASE | 600 | sans |

---

## 4. Spacing, radius, layout

- **App shell:** CSS grid, left rail fixed `232px`, main area fluid.
- **Today canvas:** max-width `640px`, centered, padding `64px 40px 80px`.
- **Wide canvas (Timeline/Calendar/Settings):** max-width `760px`, padding `56px 40px 80px`.
- **Radius:** cards/inputs `12–16px`, buttons `10px`, mood chips `12px`, pills `20px`, heatmap cells `4px`.
- **Borders:** 1px solid `--line` throughout.
- **Rhythm:** section gaps ~26–34px; generous whitespace is intentional.

---

## 5. Components (match wireframes)

- **Left rail** — brand mark (gradient rounded square + "Grateful"), nav items (Today/Timeline/Calendar/Settings) with icon + label, active state uses `--accent-soft` bg + `--accent` text. Bottom: streak card + theme toggle.
- **Nav item** — 9px/11px padding, 9px radius, hover → `--panel-2`.
- **Prompt banner** — left accent border (3px), `--accent-soft` bg, italic serif text, dismiss "✕".
- **Mood row** — 5 chips (Calm 😌 / Grateful 🙏 / Happy 😊 / Tired 😴 / Anxious 😟), emoji above label, selected = accent border + soft bg + accent text.
- **Gratitude line** — numbered (serif accent number), large serif text input, bottom border divider, italic placeholder.
- **Primary button** — `--accent` bg, dark text, 10px radius, hover brightness +6%, active scale 0.97.
- **Autosave indicator** — green dot + "Saved automatically", `--text-faint`.
- **Timeline card** — panel bg, 14px radius, date + mood emoji + serif preview; hover → accent border + translateX(3px).
- **Search box** — full width, panel bg, 11px radius.
- **Calendar heatmap** — 4 intensity levels (empty / 0.35 / 0.6 / full accent), 15px cells, 5px gap, grouped by month, legend "Less → More". Stats row below (current streak, longest, total, top mood).
- **Settings** — grouped cards, rows with title + description + control (toggle switch or pill dropdown). Toggle: 42×24 track, accent when on, `--panel-2` when off.
- **Reward toast** — fixed bottom-center pill, accent bg, dark text, slides up + fades in on "Complete today", auto-dismiss ~2.6s. Copy: "🔥 Streak +1 — {n} days! Nice."

---

## 6. Motion & micro-interactions

- Screen transitions: fade + 6px translateY, ~0.35s.
- Theme switch: 0.4s ease on background/color.
- Button active: scale 0.97.
- Timeline card hover: translateX(3px).
- Toast: cubic-bezier(.2,.8,.3,1), slide-up 80px→0.
- Keep all motion subtle; nothing bouncy or attention-grabbing.

---

## 7. Iconography

Wireframes use simple glyphs (✎ ☰ ▦ ⚙ ✦). For the real app use a clean line-icon set (e.g. **lucide-react**): PenLine (Today), List/LayoutList (Timeline), CalendarDays (Calendar), Settings (Settings), Flame (streak). Keep them thin-stroke and muted.

---

## 8. Accessibility

- Maintain WCAG AA contrast in both themes (verify accent-on-bg for text uses; the accent is for large text/UI, not small body copy on light bg).
- Full keyboard flow: Tab through lines, Enter to advance, Cmd/Ctrl+S is a no-op (autosave), Esc dismisses toast/prompt.
- Respect `prefers-reduced-motion` — disable transitions when set.
- Focus rings visible on all inputs and controls.

---

*The `design/wireframes.html` file is the visual reference. When in doubt, open it and match it.*
