/**
 * @fake stand-in
 * @feature weekly-review
 * @for GET /api/reviews/weekly
 * @why There is no weekly review endpoint, and tasks do not record when they were completed.
 * @contract WeeklyReview { weekStart: number; weekEnd: number; finishedTasks: { id, title, completedAt }[]; focusSeconds: integer }
 * @screens review
 */
import { standIn } from '../../fake'
import { WeeklyReviewSchema } from '../../../src/types'

const TITLES = [
  'Write the Q1 planning doc',
  'Review onboarding copy',
  'Fix the calendar sync bug',
  'Prepare client demo',
  'Clear the inbox backlog',
  'Book the team offsite',
]

function lastWeekMonday() {
  const today = new Date()
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7) - 7)
  return monday
}

/** Add ?state=empty, ?state=error or ?state=loading to the preview link to see those states. */
export const handlers = [
  standIn('get', '/api/reviews/weekly', WeeklyReviewSchema, async () => {
    const state = new URL(window.location.href).searchParams.get('state')
    if (state === 'error') return Response.json({ error: 'review unavailable' }, { status: 500 })
    if (state === 'loading') await new Promise(() => {})

    const start = lastWeekMonday()
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    end.setMilliseconds(-1)
    const empty = state === 'empty'

    return {
      weekStart: start.getTime(),
      weekEnd: end.getTime(),
      finishedTasks: empty
        ? []
        : TITLES.map((title, index) => {
            const day = new Date(start)
            day.setDate(day.getDate() + (index % 5))
            day.setHours(10 + index, 15)
            return { id: `review-${index}`, title, completedAt: day.getTime() }
          }),
      focusSeconds: empty ? 0 : 11 * 3600 + 20 * 60,
    }
  }),
]
