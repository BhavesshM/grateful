# Gratitude Journal — Product Requirements (v0.1)

*A calm, beautiful desktop journaling app. Built first for one user (you), designed to feel like a premium product from day one.*

---

## 1. Product vision

A quiet daily ritual that makes you notice what's good. Open the app, spend two minutes, feel a little lighter, and build a streak you don't want to break. The app should feel less like software and more like a well-made physical notebook — warm, intentional, and free of clutter.

**One-line pitch:** *The two-minute daily habit that trains your brain toward gratitude.*

**North-star metric:** consecutive days journaled (streak). Everything in the MVP exists to protect and grow that number.

### Design principles
- **Calm over busy.** Generous whitespace, one thing on screen at a time, no notification badges screaming for attention.
- **Guide, don't overwhelm.** The blank page is the enemy. Always offer a prompt, never force it.
- **Reward showing up, not performing.** Celebrate consistency, not word count or "quality."
- **Fast in, fast out.** The whole loop (open → write → done) should take under two minutes.
- **Yours and private.** Local-first, no account needed to start. Your words never feel surveilled.

---

## 2. Who it's for

Primary user: you — someone who wants a gentle daily gratitude habit and appreciates elegant, well-crafted tools. This narrow focus is a feature: it lets us cut anything that doesn't serve a single motivated person, and avoid the bloat that kills journaling apps.

---

## 3. The core loop (MVP)

This is the entire product for v1. If we nail this loop and make it beautiful, we have a product.

1. **Open** → land directly on today's entry, cursor ready, a gentle prompt visible.
2. **Write** → three gratitude lines (or freeform), with an optional mood pick.
3. **Save** → auto-saves as you type; a small, satisfying "streak +1" moment on first save of the day.
4. **Leave** → you feel done. No nagging, no upsell.

---

## 4. MVP features (build first)

### 4.1 Today view (the home screen)
The app always opens here. Shows the date, a rotating gratitude prompt, and a clean writing area. This is 80% of the product.

- **Three-line gratitude format** as the default: "Three things I'm grateful for today." Structured enough to beat the blank page, short enough to always finish.
- **Freeform toggle** for days you want to write more.
- **Auto-save** — never a save button, never lost work.
- **Gentle prompt** at the top that rotates daily (e.g., "Who made your day easier today?"). Dismissible if you'd rather freewrite.

### 4.2 Mood check-in
A single, optional tap before or after writing — a small row of expressive states (e.g., calm, happy, tired, anxious, grateful). One tap, no scale, no friction. Seeds future insights without feeling like data entry.

### 4.3 Streak & gentle nudge
- **Streak counter** shown subtly (not a huge number). The emotional core of retention.
- **One daily reminder** at a user-set time — worded warmly ("A quiet minute for today?"), never guilt-based.
- **Streak forgiveness:** one "grace day" so a single miss doesn't reset you to zero. Reduces the shame spiral that makes people quit.

### 4.4 Timeline / history
A simple reverse-chronological list of past entries. Each shows date, mood, and a one-line preview. Tapping opens the full entry (read-only by default, editable on intent). This is where the habit's payoff becomes visible — scrolling back through good days.

### 4.5 Search & calendar
- **Search** across all entries by keyword.
- **Calendar heatmap** (like GitHub contributions) — filled days show consistency at a glance and are quietly motivating.

### 4.6 The essentials
- **Local-first storage**, works fully offline.
- **Light + dark themes**, both designed carefully (dark is the default mood for evening journaling).
- **Export** to plain text / Markdown / PDF — so your words are never trapped.

---

## 5. UX & design direction

- **Warm, editorial typography.** A refined serif for entries (feels like writing), clean sans for UI. Type is the hero.
- **A muted, warm palette.** Cream/paper light mode, deep charcoal dark mode, one soft accent color for the streak and highlights.
- **Micro-interactions that reward.** A subtle animation when you complete today's entry; the streak number gently pulsing up. These small moments are what make a habit stick.
- **Layout like Slack/Notion desktop:** a slim left rail (Today, Timeline, Calendar, Settings), a spacious main canvas. Familiar, uncluttered.
- **Onboarding as a first entry.** No slideshow tour — teach by having the user write their first gratitude line in the first 30 seconds. The product explains itself.
- **Empty states that guide.** Every empty screen offers the next gentle action rather than a blank void.

### How the UX nudges daily journaling
- Opening straight to today's entry removes all friction.
- The streak + heatmap make consistency *visible*, which is its own motivation.
- Grace days remove the fear of failure that causes people to abandon streak apps.
- Warm, non-guilt reminders respect the user, so the nudge doesn't get muted/ignored.
- The daily prompt kills the blank-page problem — the #1 reason journaling habits die.

---

## 6. Explicitly NOT in the MVP (deliberate cuts)

Cutting these keeps v1 shippable and calm:

- Cloud sync / accounts / multi-device
- AI reflections or auto-summaries
- Rich media (photos, voice, drawings)
- Social / sharing features
- Analytics dashboards beyond the calendar heatmap
- Tags, folders, multiple journals

---

## 7. Later phases (the enhancement roadmap)

**Phase 2 — Depth & insight**
- Mood trends over time (simple, beautiful charts).
- "On this day" resurfacing of past entries.
- Photo attachments and voice notes.
- Prompt packs (gratitude, reflection, self-compassion).
- Weekly review: a gentle Sunday recap of your week's highlights.

**Phase 3 — Intelligence (opt-in, private)**
- AI reflections: a warm weekly summary of themes and wins (local or privacy-preserving).
- Smart prompts that adapt to your mood and what you've written before.
- Pattern insights ("you tend to feel calmer on days you journal in the morning").

**Phase 4 — Reach**
- Encrypted cloud sync + mobile companion.
- Widgets / menu-bar quick-capture.
- Import from other journaling apps.

---

## 8. Success signals (for a personal MVP)

- You open it without being reminded.
- Your streak passes 7, then 30 days.
- You catch yourself scrolling back to reread good days.
- Writing an entry feels like a relief, not a chore.

---

## 9. Tech direction (to decide later, noted here)

Tauri is a strong fit: native-feeling desktop app, tiny footprint, web-based UI (so we get the design polish easily), and local-first storage maps naturally to a local SQLite/file store. We'll design the data model and architecture in a separate pass once these features are locked.

---

*Next step: confirm the MVP scope above, then we move to data model, screen wireframes, and the Tauri architecture.*
