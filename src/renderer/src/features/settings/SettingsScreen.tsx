import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import type {
  EntryFormat,
  ExportFormat,
  Settings,
  SettingsInput,
  Theme,
} from '../../../../shared/types'
import { api } from '../../lib/api'
import { useUi } from '../../store/ui'

export function SettingsScreen() {
  const settings = useQuery({ queryKey: ['settings'], queryFn: () => api.getSettings() })

  return (
    <div className="max-w-[760px] mx-auto px-10 pt-14 pb-20">
      <div className="font-serif text-[26px] mb-1">Settings</div>
      <div className="text-text-dim text-[13.5px] mb-[30px]">
        Small, calm choices. Nothing shouts here.
      </div>
      {settings.data ? <SettingsBody settings={settings.data} /> : null}
    </div>
  )
}

function SettingsBody({ settings }: { settings: Settings }) {
  const qc = useQueryClient()
  const setTheme = useUi((s) => s.setTheme)

  const update = useMutation({
    mutationFn: (input: SettingsInput) => api.updateSettings(input),
    onSuccess: (next) => {
      qc.setQueryData(['settings'], next)
      // Grace-day toggle affects streak math — refresh derived queries.
      void qc.invalidateQueries({ queryKey: ['streak'] })
      void qc.invalidateQueries({ queryKey: ['stats'] })
    },
  })

  const change = (patch: SettingsInput) => update.mutate(patch)

  return (
    <>
      <Group>
        <Row title="Daily reminder" description="A gentle, guilt-free nudge to journal">
          <Switch
            on={settings.reminderEnabled}
            onChange={(v) => change({ reminderEnabled: v })}
          />
        </Row>
        <Row title="Reminder time" description="When your quiet minute happens">
          <TimePill
            value={settings.reminderTime}
            disabled={!settings.reminderEnabled}
            onChange={(v) => change({ reminderTime: v })}
          />
        </Row>
        <Row title="Grace day" description="One miss won't reset your streak">
          <Switch
            on={settings.graceDayEnabled}
            onChange={(v) => change({ graceDayEnabled: v })}
          />
        </Row>
      </Group>

      <Group>
        <Row title="Default format" description="Three-line gratitude or freeform">
          <SelectPill<EntryFormat>
            value={settings.defaultFormat}
            onChange={(v) => change({ defaultFormat: v })}
            options={[
              { value: 'gratitude', label: 'Three lines' },
              { value: 'freeform', label: 'Freeform' },
            ]}
          />
        </Row>
        <Row title="Appearance" description="Light or dark writing space">
          <SelectPill<Theme>
            value={settings.theme}
            onChange={(v) => {
              setTheme(v) // optimistic UI flip
              change({ theme: v })
            }}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
            ]}
          />
        </Row>
      </Group>

      <Group>
        <Row title="Export your words" description="Markdown or plain text — always yours">
          <ExportPill />
        </Row>
        <Row title="Storage" description="Everything stays local on this device">
          <StaticPill>Local only</StaticPill>
        </Row>
      </Group>
    </>
  )
}

function Group({ children }: { children: ReactNode }) {
  return (
    <div className="bg-panel border border-line rounded-[14px] mb-4 overflow-hidden">{children}</div>
  )
}

function Row({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <div className="flex justify-between items-center px-5 py-4 border-b border-line last:border-b-0">
      <div>
        <div className="text-[14px]">{title}</div>
        <div className="text-[12px] text-text-dim mt-0.5">{description}</div>
      </div>
      {children}
    </div>
  )
}

function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={[
        'relative w-[42px] h-[24px] rounded-[14px] transition-colors',
        on ? 'bg-accent' : 'bg-panel-2',
      ].join(' ')}
    >
      <span
        className={[
          'absolute top-[3px] w-[18px] h-[18px] rounded-full bg-white transition-[left] duration-200',
          on ? 'left-[21px]' : 'left-[3px]',
        ].join(' ')}
      />
    </button>
  )
}

function TimePill({
  value,
  disabled,
  onChange,
}: {
  value: string
  disabled: boolean
  onChange: (v: string) => void
}) {
  return (
    <input
      type="time"
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={[
        'px-3 py-[6px] rounded-[20px]',
        'border border-line bg-transparent',
        'text-[12.5px] text-text-dim',
        'focus:outline-none focus:border-accent',
        'disabled:opacity-50',
      ].join(' ')}
    />
  )
}

function SelectPill<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: Array<{ value: T; label: string }>
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className={[
        'px-3 py-[6px] rounded-[20px]',
        'border border-line bg-transparent',
        'text-[12.5px] text-text-dim',
        'focus:outline-none focus:border-accent',
      ].join(' ')}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-panel text-text">
          {o.label}
        </option>
      ))}
    </select>
  )
}

function StaticPill({ children }: { children: ReactNode }) {
  return (
    <span className="px-[13px] py-[6px] rounded-[20px] border border-line text-[12.5px] text-text-dim">
      {children}
    </span>
  )
}

type ExportStatus = 'idle' | 'exporting' | 'done' | 'failed'

function ExportPill() {
  const [status, setStatus] = useState<ExportStatus>('idle')
  const doExport = async (format: ExportFormat) => {
    setStatus('exporting')
    try {
      const path = await api.exportJournal(format)
      setStatus(path ? 'done' : 'idle')
    } catch {
      setStatus('failed')
    }
  }
  return (
    <div className="flex items-center gap-2">
      {status === 'done' ? <span className="text-[11.5px] text-success">Saved ✓</span> : null}
      {status === 'failed' ? <span className="text-[11.5px] text-text-faint">Failed</span> : null}
      <button
        type="button"
        onClick={() => void doExport('markdown')}
        disabled={status === 'exporting'}
        className={[
          'px-[13px] py-[6px] rounded-[20px] border border-line',
          'text-[12.5px] text-text-dim hover:text-text hover:border-accent',
          'transition-colors disabled:opacity-50',
        ].join(' ')}
      >
        {status === 'exporting' ? 'Exporting…' : 'Export .md'}
      </button>
      <button
        type="button"
        onClick={() => void doExport('txt')}
        disabled={status === 'exporting'}
        className={[
          'px-[13px] py-[6px] rounded-[20px] border border-line',
          'text-[12.5px] text-text-dim hover:text-text hover:border-accent',
          'transition-colors disabled:opacity-50',
        ].join(' ')}
      >
        Export .txt
      </button>
    </div>
  )
}

