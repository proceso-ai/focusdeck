import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './tokens.css'
import './IconButton.css'

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Spoken name of the button; required because it shows only an icon. */
  label: string
  icon: ReactNode
  size?: 'md' | 'sm'
  /** focus: the amber "start a pomodoro" action. */
  tone?: 'default' | 'focus'
  /** Set for on/off toggles; leave out for plain actions. */
  pressed?: boolean
  /** warning: a toggle whose on state has side effects, such as edit mode. */
  pressedTone?: 'accent' | 'warning'
}

export function IconButton({
  label,
  icon,
  size = 'md',
  tone = 'default',
  pressed,
  pressedTone = 'accent',
  type = 'button',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={clsx(
        'ui-icon-button',
        `ui-icon-button--${size}`,
        `ui-icon-button--${tone}`,
        pressed && `ui-icon-button--on-${pressedTone}`,
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  )
}
