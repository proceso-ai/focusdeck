import type { ReactNode } from 'react'
import './tokens.css'
import './EmptyState.css'

export type EmptyStateProps =
  /** boxed: fills a list or panel that has nothing in it yet. */
  | { variant?: 'boxed'; title: string; hint?: string; icon?: ReactNode }
  /** inline: one quiet line inside a card. */
  | { variant: 'inline'; title: string }

export function EmptyState(props: EmptyStateProps) {
  if (props.variant === 'inline') return <p className="ui-empty-line">{props.title}</p>

  return (
    <div className="ui-empty">
      {props.icon}
      <p>{props.title}</p>
      {props.hint && <span>{props.hint}</span>}
    </div>
  )
}
