import { Fragment, type ReactNode } from 'react'
import { Badge } from '../../components/ui'
import { useI18n } from '../../i18n'
import type { Habit } from '../../types'
import { scheduleLabel, STATUS_META, streakLabel } from './labels'

interface HabitTableProps {
  habits: Habit[]
  openId: string | null
  onSelect: (id: string) => void
  /** Set to show the open habit in a row under its own; leave out when it opens over the page. */
  renderExpanded?: (habit: Habit) => ReactNode
}

export function HabitTable({ habits, openId, onSelect, renderExpanded }: HabitTableProps) {
  const { t } = useI18n()

  return (
    <div className="habit-table-scroll">
      <table className="habit-table">
        <thead>
          <tr>
            <th scope="col">{t('habits.column.name')}</th>
            <th scope="col">{t('habits.column.schedule')}</th>
            <th scope="col">{t('habits.column.streak')}</th>
            <th scope="col">{t('habits.column.status')}</th>
          </tr>
        </thead>
        <tbody>
          {habits.map((habit) => {
            const open = habit.id === openId
            const status = STATUS_META[habit.status]
            return (
              <Fragment key={habit.id}>
                <tr className={open ? 'selected' : undefined} onClick={() => onSelect(habit.id)}>
                  <th scope="row">
                    {/* The button carries keyboard access; its click reaches the row handler. */}
                    <button
                      type="button"
                      className="habit-name"
                      aria-expanded={renderExpanded ? open : undefined}
                      aria-haspopup={renderExpanded ? undefined : 'dialog'}
                    >
                      {habit.name}
                    </button>
                  </th>
                  <td>{scheduleLabel(habit.scheduledDays, t)}</td>
                  <td className="tabular">{streakLabel(habit.currentStreak, t)}</td>
                  <td><Badge tone={status.tone} className={status.className}>{t(status.labelKey)}</Badge></td>
                </tr>
                {open && renderExpanded && (
                  <tr className="habit-expanded">
                    <td colSpan={4}>{renderExpanded(habit)}</td>
                  </tr>
                )}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
