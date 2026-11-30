import { clsx } from 'clsx'
import type { HTMLAttributes, ReactNode } from 'react'
import './tokens.css'
import './Badge.css'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** count: a number beside a label. tag: a small marker. status: a header pill. */
  shape?: 'count' | 'tag' | 'status'
  tone?: 'neutral' | 'muted' | 'accent' | 'danger'
  icon?: ReactNode
}

export function Badge({ shape = 'tag', tone = 'accent', icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={clsx('ui-badge', `ui-badge--${shape}`, `ui-badge--${tone}`, className)} {...rest}>
      {icon}
      {children}
    </span>
  )
}
