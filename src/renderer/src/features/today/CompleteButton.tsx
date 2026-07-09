import type { SaveStatus } from './useAutosave'
import { Button } from '../../ui/Button'

interface Props {
  status: SaveStatus
  completed: boolean
  disabled: boolean
  onComplete: () => void
}

export function CompleteButton({ status, completed, disabled, onComplete }: Props) {
  return (
    <div className="flex items-center justify-between mt-[34px]">
      <AutosaveIndicator status={status} />
      <Button onClick={onComplete} disabled={disabled || completed}>
        {completed ? 'Completed today ✓' : 'Complete today ✓'}
      </Button>
    </div>
  )
}

function AutosaveIndicator({ status }: { status: SaveStatus }) {
  const label = status === 'saving' ? 'Saving…' : 'Saved automatically'
  const dotClass = status === 'saving' ? 'bg-text-faint' : 'bg-success'
  return (
    <div className="flex items-center gap-[7px] text-[12px] text-text-faint">
      <span className={`w-[7px] h-[7px] rounded-full ${dotClass}`} />
      {label}
    </div>
  )
}
