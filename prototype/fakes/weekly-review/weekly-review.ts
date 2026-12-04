/**
 * @fake stand-in
 * @feature weekly-review
 * @for GET /api/weekly-review
 * @why Tasks keep no completion time and focus time has no dates, so there is no per-week summary yet.
 * @contract WeeklyReview { weekStart: date; weekEnd: date; finishedTasks: { id, title, projectId, completedAt }[]; focusSeconds: integer; focusSessionCount: integer }
 * @screens review
 */
import { standIn } from '../../fake'
import { WeeklyReviewSchema } from '../../../src/types'

const FINISHED = [
  { title: 'Draft the Q1 roadmap', projectId: 'work', day: 0, hour: 11 },
  { title: 'Review onboarding copy', projectId: 'work', day: 0, hour: 16 },
  { title: 'Read chapter 4 of the stats book', projectId: 'study', day: 1, hour: 20 },
  { title: 'Ship the settings page fix', projectId: 'side', day: 2, hour: 15 },
  { title: 'Book the dentist', projectId: 'life', day: 2, hour: 9 },
  { title: 'Prepare the client demo', projectId: 'work', day: 3, hour: 17 },
  { title: 'Weekly planning', projectId: 'work', day: 4, hour: 10 },
]

function dateAt(weekStart: string, day: number, hour = 0) {
  const [year, month, date] = weekStart.split('-').map(Number)
  return new Date(year, month - 1, date + day, hour)
}

function key(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export const handlers = [
  standIn('get', '/api/weekly-review', WeeklyReviewSchema, ({ url }) => {
    const weekStart = url.searchParams.get('weekStart') ?? key(new Date())
    return {
      weekStart,
      weekEnd: key(dateAt(weekStart, 6)),
      finishedTasks: FINISHED.map((task, index) => ({
        id: `review-${index}`,
        title: task.title,
        projectId: task.projectId,
        completedAt: dateAt(weekStart, task.day, task.hour).getTime(),
      })),
      focusSeconds: 11 * 3600 + 25 * 60,
      focusSessionCount: 27,
    }
  }),
]
