/**
 * Screenshot capture for README.
 *
 * Approach:
 *   1. Point Electron at a throwaway --user-data-dir so we don't touch the real DB.
 *   2. Pre-seed a fresh journal.db inside that dir with a plausible mix of
 *      completed past entries + a partial "today" so every screen has real content.
 *   3. Launch the packaged main via Playwright's _electron API, navigate through
 *      the rail, capture PNGs into docs/screenshots/.
 *   4. Flip the theme and capture the light-mode variant of Today.
 *
 * Run: `npm run screenshots`
 */

import { _electron as electron, type ElectronApplication, type Page } from 'playwright'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, existsSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tmpdir } from 'node:os'

// Seeding uses the system `sqlite3` CLI rather than importing better-sqlite3.
// The bundled better-sqlite3 is compiled against Electron's Node ABI
// (postinstall runs electron-builder install-app-deps), so it can't be loaded
// from a plain node/tsx process without a second rebuild.

const __dirname = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(__dirname, '..')
const mainEntry = join(projectRoot, 'out/main/index.js')
const outDir = join(projectRoot, 'docs/screenshots')

if (!existsSync(mainEntry)) {
  console.error(`Missing ${mainEntry}. Run \`npm run build\` first.`)
  process.exit(1)
}

mkdirSync(outDir, { recursive: true })

// A calm, generic set of gratitude lines — nothing personal-looking, but not
// obviously placeholder either. Rotates through moods to give the calendar +
// timeline visual variety.
const SEED_DAYS: Array<{
  daysAgo: number
  mood: 'calm' | 'grateful' | 'happy' | 'tired' | 'anxious' | null
  lines: string[]
}> = [
  { daysAgo: 1, mood: 'grateful', lines: ['A quiet coffee before anyone was up', 'Finished the chapter I have been avoiding', 'The way the light hit the kitchen at 4pm'] },
  { daysAgo: 2, mood: 'calm', lines: ['A long walk without checking my phone', 'Cold water at exactly the right time', 'A short honest conversation'] },
  { daysAgo: 3, mood: 'happy', lines: ['My partner laughed at something I said', 'Music I had forgotten I loved', 'Warm bread from the corner place'] },
  { daysAgo: 4, mood: 'tired', lines: ['Getting through the meeting anyway', 'A friend who did not need me to be up', 'Bed by ten'] },
  { daysAgo: 5, mood: 'grateful', lines: ['Rain on the window while I worked', 'A stranger who held the door', 'A small win at work I noticed'] },
  { daysAgo: 6, mood: 'calm', lines: ['Ten minutes on the balcony', 'A book I did not want to put down', 'Nothing on the schedule'] },
  { daysAgo: 8, mood: 'happy', lines: ['A dog on the street stopped for me', 'A meal that was exactly what I wanted', 'Old photos I had forgotten'] },
  { daysAgo: 9, mood: 'grateful', lines: ['Slept through the night', 'The plant that survived my neglect', 'A text from someone I miss'] },
  { daysAgo: 10, mood: 'calm', lines: ['Morning stretch felt easier', 'Warm shower after a cold walk', 'A quiet afternoon'] },
  { daysAgo: 12, mood: 'anxious', lines: ['Made it through anyway', 'A friend who listened without fixing', 'The evening finally arriving'] },
  { daysAgo: 13, mood: 'grateful', lines: ['A day where nothing broke', 'Fresh sheets', 'A film that surprised me'] },
  { daysAgo: 14, mood: 'happy', lines: ['A morning without an alarm', 'Perfect toast', 'Someone remembered a detail I told them'] },
  { daysAgo: 16, mood: 'calm', lines: ['A slow start on purpose', 'The park was almost empty', 'Tea while it was still hot'] },
  { daysAgo: 17, mood: 'grateful', lines: ['A message I did not expect', 'The commute was gentle', 'Ended the day proud of one small thing'] },
  { daysAgo: 19, mood: 'happy', lines: ['A laugh that caught me off guard', 'Dinner with people I like', 'The kind of tired that means it was a good day'] },
]

function toLocalYmd(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function sqlEscape(s: string): string {
  return s.replace(/'/g, "''")
}

function seedDatabase(dbPath: string): void {
  // Assumes Electron/Drizzle has already created the schema and default rows
  // (settings row, seed prompts). We only insert entries + gratitude_lines.
  const stmts: string[] = []
  stmts.push('PRAGMA foreign_keys = ON;')

  const now = new Date()
  for (const day of SEED_DAYS) {
    const d = new Date(now)
    d.setDate(d.getDate() - day.daysAgo)
    d.setHours(20, 30, 0, 0)
    const ymd = toLocalYmd(d)
    const iso = d.toISOString()
    const entryId = randomUUID()
    const mood = day.mood ? `'${day.mood}'` : 'NULL'
    stmts.push(
      `INSERT INTO entries (id, entry_date, format, mood, body, created_at, updated_at, completed_at) VALUES ('${entryId}', '${ymd}', 'gratitude', ${mood}, '', '${iso}', '${iso}', '${iso}');`,
    )
    for (let i = 0; i < 3; i++) {
      const text = sqlEscape(day.lines[i] ?? '')
      stmts.push(
        `INSERT INTO gratitude_lines (id, entry_id, position, text) VALUES ('${randomUUID()}', '${entryId}', ${i}, '${text}');`,
      )
    }
  }

  // Today: partially filled but NOT completed — Today screen shows a natural
  // in-progress state (2 lines written, mood picked, autosave "Saved" state).
  const today = new Date()
  const todayYmd = toLocalYmd(today)
  const todayIso = today.toISOString()
  const todayId = randomUUID()
  stmts.push(
    `INSERT INTO entries (id, entry_date, format, mood, body, created_at, updated_at, completed_at) VALUES ('${todayId}', '${todayYmd}', 'gratitude', 'grateful', '', '${todayIso}', '${todayIso}', NULL);`,
  )
  const todayLines = [
    'A cup of tea while the house was still quiet',
    'A message from a friend I had not heard from in months',
    '',
  ]
  for (let i = 0; i < 3; i++) {
    const text = sqlEscape(todayLines[i] ?? '')
    stmts.push(
      `INSERT INTO gratitude_lines (id, entry_id, position, text) VALUES ('${randomUUID()}', '${todayId}', ${i}, '${text}');`,
    )
  }

  execFileSync('sqlite3', [dbPath], { input: stmts.join('\n'), stdio: ['pipe', 'inherit', 'inherit'] })
}

async function clickRail(page: Page, label: string): Promise<void> {
  await page.getByRole('button', { name: new RegExp(`^${label}$`, 'i') }).click()
  await page.waitForTimeout(400)
}

async function shot(page: Page, name: string): Promise<void> {
  const path = join(outDir, `${name}.png`)
  await page.screenshot({ path, type: 'png' })
  console.log(`  ✓ ${name}.png`)
}

async function initSchema(userDataDir: string): Promise<void> {
  // First launch: let Electron/Drizzle create the schema, settings row, and
  // seed the prompts table. We close immediately after that runs.
  const app = await electron.launch({
    args: [mainEntry, `--user-data-dir=${userDataDir}`],
  })
  await app.firstWindow()
  await app.close()
}

async function main(): Promise<void> {
  const userDataDir = join(tmpdir(), `grateful-shots-${Date.now()}`)
  mkdirSync(userDataDir, { recursive: true })

  console.log('Initializing schema…')
  await initSchema(userDataDir)

  console.log('Seeding entries…')
  seedDatabase(join(userDataDir, 'journal.db'))

  const app: ElectronApplication = await electron.launch({
    args: [mainEntry, `--user-data-dir=${userDataDir}`],
  })

  const page = await app.firstWindow()
  await page.setViewportSize({ width: 1100, height: 760 })
  await page.waitForLoadState('domcontentloaded')
  // Let react-query settle — data is local so this is quick.
  await page.waitForTimeout(1200)

  console.log('Capturing dark theme…')
  await shot(page, 'today-dark')

  await clickRail(page, 'Timeline')
  await shot(page, 'timeline-dark')

  await clickRail(page, 'Calendar')
  await shot(page, 'calendar-dark')

  await clickRail(page, 'Settings')
  await shot(page, 'settings-dark')

  console.log('Switching to light theme…')
  // The rail has a theme toggle at the bottom. Click it, then go back to Today.
  await page.getByRole('button', { name: /toggle theme/i }).click()
  await page.waitForTimeout(300)
  await clickRail(page, 'Today')
  await shot(page, 'today-light')

  await app.close()
  rmSync(userDataDir, { recursive: true, force: true })
  console.log(`\nDone. ${outDir}`)
}

main().catch((e: unknown) => {
  console.error(e)
  process.exit(1)
})
