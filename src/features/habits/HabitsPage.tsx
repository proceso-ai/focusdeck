import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Repeat } from 'lucide-react'
import { Button, EmptyState } from '../../components/ui'
import { useI18n } from '../../i18n'
import { useCalendarDayKey } from '../../lib/clock'
import { fetchHabits } from '../../lib/habits'
import { HabitListCard } from './HabitListCard'
import { OpenInDrawer } from './OpenInDrawer'
import './habits.css'

export function HabitsPage() {
  const { t } = useI18n()
  const todayKey = useCalendarDayKey()
  // The day is part of the key, so the 14 days move on at midnight.
  const { data: habits, isPending, isError, refetch } = useQuery({ queryKey: ['habits', todayKey], queryFn: fetchHabits })

  return (
    <div className="workspace view-habits">
      {habits && habits.length > 0 ? (
        <OpenInDrawer habits={habits} />
      ) : (
        <HabitListCard>
          {isPending ? (
            <div role="status">
              <EmptyState title={t('habits.loading')} icon={<Repeat size={40} strokeWidth={1.4} />} />
            </div>
          ) : isError ? (
            <div className="habit-error" role="alert">
              <EmptyState
                title={t('habits.error.title')}
                hint={t('habits.error.hint')}
                icon={<AlertTriangle size={40} strokeWidth={1.4} />}
              />
              <Button onClick={() => void refetch()}>{t('habits.error.retry')}</Button>
            </div>
          ) : (
            <EmptyState
              title={t('habits.empty.title')}
              hint={t('habits.empty.hint')}
              icon={<Repeat size={40} strokeWidth={1.4} />}
            />
          )}
        </HabitListCard>
      )}
    </div>
  )
}
