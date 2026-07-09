import { sql } from 'drizzle-orm'
import { check, index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

// Mirrors 02-Architecture.md §5. Streaks are computed, not stored.

export const entries = sqliteTable('entries', {
  id: text('id').primaryKey(),
  entryDate: text('entry_date').notNull().unique(),
  format: text('format', { enum: ['gratitude', 'freeform'] })
    .notNull()
    .default('gratitude'),
  mood: text('mood', { enum: ['calm', 'grateful', 'happy', 'tired', 'anxious'] }),
  body: text('body').notNull().default(''),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  completedAt: text('completed_at'),
})

export const gratitudeLines = sqliteTable(
  'gratitude_lines',
  {
    id: text('id').primaryKey(),
    entryId: text('entry_id')
      .notNull()
      .references(() => entries.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    text: text('text').notNull().default(''),
  },
  (t) => [index('idx_lines_entry').on(t.entryId)],
)

export const prompts = sqliteTable('prompts', {
  id: text('id').primaryKey(),
  text: text('text').notNull(),
  category: text('category').notNull().default('gratitude'),
  active: integer('active', { mode: 'boolean' }).notNull().default(true),
})

export const settings = sqliteTable(
  'settings',
  {
    id: integer('id').primaryKey(),
    reminderEnabled: integer('reminder_enabled', { mode: 'boolean' }).notNull().default(true),
    reminderTime: text('reminder_time').notNull().default('21:00'),
    graceDayEnabled: integer('grace_day_enabled', { mode: 'boolean' }).notNull().default(true),
    defaultFormat: text('default_format', { enum: ['gratitude', 'freeform'] })
      .notNull()
      .default('gratitude'),
    theme: text('theme', { enum: ['dark', 'light'] })
      .notNull()
      .default('dark'),
  },
  (t) => [check('settings_singleton', sql`${t.id} = 1`)],
)
