/**
 * @fake stand-in
 * @feature habits
 * @for GET /api/habits
 * @why Habits have no table or API yet.
 * @contract Habit[] { id: string; name: string; scheduledDays: (0-6, 0 = Monday)[]; currentStreak: integer; status: on_track | due_today | missed | paused; lastDays: { date: yyyy-MM-dd; outcome: done | missed | open | off | paused }[14] }
 * @screens /?view=habits
 */
import { format, subDays } from 'date-fns'
import { habitListSchema, type Habit, type HabitDay } from '../../../src/types'
import { standIn } from '../../fake'

interface Seed {
  id: string
  name: string
  scheduledDays: number[]
  /** Which earlier scheduled days were missed: 0 is the most recent one before today. */
  missed: number[]
  doneToday: boolean
  /** Set when the habit was paused this many days ago. */
  pausedDaysAgo?: number
}

const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]
const WEEKDAYS = [0, 1, 2, 3, 4]
const HISTORY_DAYS = 120

const SEEDS: Seed[] = [
  { id: 'stretch', name: 'Morning stretch', scheduledDays: EVERY_DAY, missed: [23, 51], doneToday: true },
  { id: 'plan', name: 'Plan the three tasks that matter', scheduledDays: WEEKDAYS, missed: [8, 30], doneToday: false },
  { id: 'read', name: 'Read 20 pages', scheduledDays: EVERY_DAY, missed: [0, 6, 7, 19], doneToday: false },
  { id: 'strength', name: 'Strength training', scheduledDays: [0, 2, 4], missed: [5, 14], doneToday: false },
  { id: 'spanish', name: 'Practise Spanish', scheduledDays: EVERY_DAY, missed: [4, 11, 12, 26], doneToday: true },
  { id: 'inbox', name: 'Clear the inbox', scheduledDays: WEEKDAYS, missed: [2, 3, 17], doneToday: true },
  { id: 'review', name: 'Weekly review', scheduledDays: [4], missed: [6], doneToday: false },
  { id: 'journal', name: 'Evening journal', scheduledDays: EVERY_DAY, missed: [9, 10], doneToday: false, pausedDaysAgo: 5 },
]

function toHabit(seed: Seed, today: Date): Habit {
  const history: HabitDay[] = []
  let earlier = 0

  // Newest first, so that "missed" counts back from today.
  for (let ago = 0; ago < HISTORY_DAYS; ago += 1) {
    const date = subDays(today, ago)
    const scheduled = seed.scheduledDays.includes((date.getDay() + 6) % 7)
    let outcome: HabitDay['outcome']
    if (seed.pausedDaysAgo != null && ago < seed.pausedDaysAgo) outcome = 'paused'
    else if (!scheduled) outcome = 'off'
    else if (ago === 0) outcome = seed.doneToday ? 'done' : 'open'
    else {
      outcome = seed.missed.includes(earlier) ? 'missed' : 'done'
      earlier += 1
    }
    history.push({ date: format(date, 'yyyy-MM-dd'), outcome })
  }

  const settled = history.filter((day) => day.outcome === 'done' || day.outcome === 'missed')
  const firstMiss = settled.findIndex((day) => day.outcome === 'missed')
  const currentStreak = firstMiss === -1 ? settled.length : firstMiss

  let status: Habit['status'] = 'on_track'
  if (seed.pausedDaysAgo != null) status = 'paused'
  else if (settled[0]?.outcome === 'missed') status = 'missed'
  else if (history[0].outcome === 'open') status = 'due_today'

  return {
    id: seed.id,
    name: seed.name,
    scheduledDays: seed.scheduledDays,
    currentStreak,
    status,
    lastDays: history.slice(0, 14).reverse(),
  }
}

export const handlers = [
  standIn('get', '/api/habits', habitListSchema, () => SEEDS.map((seed) => toHabit(seed, new Date()))),
]
