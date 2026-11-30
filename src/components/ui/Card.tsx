import { clsx } from 'clsx'
import type { HTMLAttributes, ReactNode } from 'react'
import './tokens.css'
import './Card.css'

export function Card({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <section className={clsx('ui-card', className)} {...rest} />
}

export interface CardHeaderProps {
  title: string
  subtitle?: string
  /** One button or link, shown at the right of the title. */
  action?: ReactNode
}

export function CardHeader({ title, subtitle, action }: CardHeaderProps) {
  return (
    <div className="ui-card-header">
      <div className="ui-card-header__copy">
        <div className="ui-card-title">{title}</div>
        {subtitle && <div className="ui-card-subtitle">{subtitle}</div>}
      </div>
      {action && <div className="ui-card-header__action">{action}</div>}
    </div>
  )
}

export function CardContent({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('ui-card-content', className)} {...rest} />
}
