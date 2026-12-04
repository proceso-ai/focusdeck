import type { ReactNode } from 'react'
import { Card } from './Card'
import './tokens.css'
import './StatCard.css'

export interface StatCardProps {
  title: string
  total: string | number
  caption: string
  icon: ReactNode
  tone?: 'primary' | 'info' | 'warning' | 'danger'
}

export function StatCard({ title, total, caption, icon, tone = 'primary' }: StatCardProps) {
  return (
    <Card className={`ui-stat-card ui-stat-card--${tone}`}>
      <div className="ui-stat-card__copy">
        <div className="ui-stat-card__total tabular">{total}</div>
        <div className="ui-stat-card__title">{title}</div>
        <div className="ui-stat-card__caption">{caption}</div>
      </div>
      <span className="ui-stat-card__icon" aria-hidden="true">{icon}</span>
      <span className="ui-stat-card__decoration" aria-hidden="true" />
    </Card>
  )
}
