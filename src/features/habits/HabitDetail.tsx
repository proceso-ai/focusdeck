import { format } from 'date-fns'
import { Check, Circle, Minus, Pause, X } from 'lucide-react'
import { Badge } from '../../components/ui'
import { useI18n } from '../../i18n'
import { dateKeyToDate, formatDate } from '../../lib/utils'
import type { Habit, HabitDay } from '../../types'
import { OUTCOME_LABEL_KEYS, STATUS_META, streakLabel } from './labels'

const OUTCOME_ICONS = { done: Check, missed: X, open: Circle, off: Minus, paused: Pause }
const OUTCOMES: HabitDay['outcome'][] = ['done', 'missed', 'open', 'off', 'paused']

/** What an opened habit shows, whatever it opens in. */
export function HabitDetailBody({ habit }: { habit: Habit }) {
  const { t, dateLocale } = useI18n()
  const status = STATUS_META[habit.status]
  const done = habit.lastDays.filter((day) => day.outcome === 'done').length
  const counted = done + habit.lastDays.filter((day) => day.outcome === 'missed').length
  const shown = OUTCOMES.filter((outcome) => habit.lastDays.some((day) => day.outcome === outcome))

  return (
    <div className="habit-detail-body">
      <div className="habit-detail-summary">
        <div>
          <div className="habit-detail-label">{t('habits.column.streak')}</div>
          <div className="habit-detail-streak tabular">{streakLabel(habit.currentStreak, t)}</div>
        </div>
        <Badge shape="status" tone={status.tone} className={status.className}>{t(status.labelKey)}</Badge>
      </div>

      <div>
        <div className="habit-detail-label">{t('habits.detail.lastDays')}</div>
        <p className="habit-detail-count">{t('habits.detail.count', { done, total: counted })}</p>
        <ol className="habit-days">
          {habit.lastDays.map((day) => {
            const date = dateKeyToDate(day.date) ?? new Date()
            const Icon = OUTCOME_ICONS[day.outcome]
            const label = t('habits.day.aria', { date: formatDate(date), outcome: t(OUTCOME_LABEL_KEYS[day.outcome]) })
            return (
              <li key={day.date} className={`habit-day ${day.outcome}`} title={label}>
                <span className="habit-day-name" aria-hidden="true">{format(date, 'EEEEE', { locale: dateLocale })}</span>
                <span className="habit-day-mark" aria-hidden="true"><Icon size={16} /></span>
                <span className="habit-day-number tabular" aria-hidden="true">{date.getDate()}</span>
                <span className="habit-visually-hidden">{label}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <ul className="habit-legend">
        {shown.map((outcome) => {
          const Icon = OUTCOME_ICONS[outcome]
          return (
            <li key={outcome} className={`habit-day ${outcome}`}>
              <span className="habit-day-mark" aria-hidden="true"><Icon size={16} /></span>
              {t(OUTCOME_LABEL_KEYS[outcome])}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
