import { Badge } from '../../components/ui'
import { useI18n } from '../../i18n'
import type { Habit } from '../../types'
import { scheduleLabel, STATUS_META, streakLabel } from './labels'

interface HabitTableProps {
  habits: Habit[]
  openId: string | null
  onSelect: (id: string) => void
}

export function HabitTable({ habits, openId, onSelect }: HabitTableProps) {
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
            const status = STATUS_META[habit.status]
            return (
              <tr key={habit.id} className={habit.id === openId ? 'selected' : undefined} onClick={() => onSelect(habit.id)}>
                <th scope="row">
                  {/* The button carries keyboard access; its click reaches the row handler. */}
                  <button type="button" className="habit-name" aria-haspopup="dialog">
                    {habit.name}
                  </button>
                </th>
                <td>{scheduleLabel(habit.scheduledDays, t)}</td>
                <td className="tabular">{streakLabel(habit.currentStreak, t)}</td>
                <td><Badge tone={status.tone} className={status.className}>{t(status.labelKey)}</Badge></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
