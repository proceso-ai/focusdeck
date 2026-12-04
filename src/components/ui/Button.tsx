import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './tokens.css'
import './Button.css'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary: the main action. ghost: secondary. focus: timer actions. danger: delete. */
  variant?: 'primary' | 'ghost' | 'focus' | 'danger'
  size?: 'md' | 'sm'
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  size = 'md',
  icon,
  type = 'button',
  className,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx('ui-button', `ui-button--${variant}`, `ui-button--${size}`, className)}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
