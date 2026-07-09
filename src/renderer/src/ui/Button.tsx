import { forwardRef, type ButtonHTMLAttributes } from 'react'

// Primary button from design spec §5. Accent bg, dark text, 10px radius,
// brightness hover, active scale — all baked in.
type Props = ButtonHTMLAttributes<HTMLButtonElement>

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { className = '', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      {...rest}
      className={[
        'inline-flex items-center justify-center gap-2',
        'bg-accent text-on-accent font-semibold text-[13.5px]',
        'px-[22px] py-[11px] rounded-btn',
        'transition-[transform,filter] duration-150 ease-out',
        'hover:brightness-[1.06] active:scale-[0.97]',
        'disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:brightness-100',
        className,
      ].join(' ')}
    />
  )
})
