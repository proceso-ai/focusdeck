/**
 * @fake stand-in
 * @feature focus-streaks
 * @for GET /api/streaks
 * @why Streaks have no table or API yet; the server should count days with at least one finished focus session in the user's time zone.
 * @contract StreakSummary { currentStreak: integer; bestStreak: integer; todayCounted: boolean; lastActiveDate: YYYY-MM-DD | null }
 * @screens /  (overview, streak card)
 */
import { delay } from 'msw'
import { standIn } from '../../fake'
import { StreakSummarySchema, type StreakSummary } from '../../../src/types'

// Add ?streak=<case> to the page address to see each state of the card:
// counted (default), pending, broken, new-best, empty, loading, error.
function scenario() {
  return new URLSearchParams(window.location.search).get('streak') ?? 'counted'
}

function day(offset: number) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const cases: Record<string, StreakSummary> = {
  counted: { currentStreak: 6, bestStreak: 14, todayCounted: true, lastActiveDate: day(0) },
  pending: { currentStreak: 6, bestStreak: 14, todayCounted: false, lastActiveDate: day(-1) },
  broken: { currentStreak: 0, bestStreak: 14, todayCounted: false, lastActiveDate: day(-3) },
  'new-best': { currentStreak: 15, bestStreak: 15, todayCounted: true, lastActiveDate: day(0) },
  empty: { currentStreak: 0, bestStreak: 0, todayCounted: false, lastActiveDate: null },
}

export const handlers = [
  standIn('get', '/api/streaks', StreakSummarySchema, async () => {
    const which = scenario()
    if (which === 'loading') await delay('infinite')
    await delay(400)
    if (which === 'error') throw Response.json({ error: 'streaks unavailable' }, { status: 500 })
    return cases[which] ?? cases.counted
  }),
]
