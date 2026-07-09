import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

// Slides up from bottom-center. Auto-dismisses ~2.6s (design spec §5).
// Rendered via portal so it isn't clipped by main-canvas overflow.
interface Props {
  message: string | null
  onDismiss: () => void
}

const DISMISS_MS = 2600

export function RewardToast({ message, onDismiss }: Props) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!message) return
    // Kick off the enter transition next frame so the mounted state is off first.
    const enter = window.requestAnimationFrame(() => setVisible(true))
    const dismiss = window.setTimeout(() => {
      setVisible(false)
      window.setTimeout(onDismiss, 400) // match transition duration
    }, DISMISS_MS)
    return () => {
      window.cancelAnimationFrame(enter)
      window.clearTimeout(dismiss)
    }
  }, [message, onDismiss])

  if (!message) return null

  return createPortal(
    <div
      role="status"
      className={[
        'fixed bottom-7 left-1/2 z-50',
        'bg-accent text-on-accent',
        'px-[22px] py-3 rounded-[30px] font-semibold text-[13.5px]',
        'shadow-[0_8px_30px_rgba(0,0,0,0.35)]',
        'flex items-center gap-[9px] pointer-events-none',
        'transition-[opacity,transform] duration-[400ms]',
        visible
          ? 'opacity-100 -translate-x-1/2 translate-y-0'
          : 'opacity-0 -translate-x-1/2 translate-y-[80px]',
      ].join(' ')}
      style={{ transitionTimingFunction: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }}
    >
      {message}
    </div>,
    document.body,
  )
}
