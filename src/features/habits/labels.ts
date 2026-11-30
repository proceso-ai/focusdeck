import type { BadgeProps } from '../../components/ui'
import type { MessageKey, MessageParams } from '../../i18n'
import type { Habit, HabitDay } from '../../types'

type Translate = (key: MessageKey, params?: MessageParams) => string

interface StatusMeta {
  labelKey: MessageKey
  tone: NonNullable<BadgeProps['tone']>
  /** For a colour the library tag has no tone for; styled in habits.css. */
  className?: string
}

export const STATUS_META: Record<Habit['status'], StatusMeta> = {
  on_track: { labelKey: 'habits.status.onTrack', tone: 'accent' },
  due_today: { labelKey: 'habits.status.dueToday', tone: 'neutral' },
  missed: { labelKey: 'habits.status.missed', tone: 'neutral', className: 'habit-status-amber' },
  paused: { labelKey: 'habits.status.paused', tone: 'muted' },
}

export const OUTCOME_LABEL_KEYS: Record<HabitDay['outcome'], MessageKey> = {
  done: 'habits.day.done',
  missed: 'habits.day.missed',
  open: 'habits.day.open',
  off: 'habits.day.off',
  paused: 'habits.day.paused',
}

export function scheduleLabel(days: number[], t: Translate) {
  if (days.length === 7) return t('habits.schedule.daily')
  if (days.join() === '0,1,2,3,4') return t('habits.schedule.weekdays')
  return days.map((day) => t(`weekday.long.${day}` as MessageKey)).join(' · ')
}

export function streakLabel(streak: number, t: Translate) {
  if (streak === 0) return t('habits.streak.none')
  if (streak === 1) return t('habits.streak.one')
  return t('habits.streak.many', { count: streak })
}
