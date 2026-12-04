import { useQuery } from '@tanstack/react-query'
import { WeeklyReviewSchema, type WeeklyReview } from '../types'
import { addLocalDays, getWeekStart, toDateKey } from './utils'

/** The Monday that starts last week, as yyyy-MM-dd. */
export function lastWeekStartKey(now: Date = new Date()) {
  return toDateKey(addLocalDays(getWeekStart(now), -7))
}

export async function fetchWeeklyReview(weekStart: string): Promise<WeeklyReview> {
  const response = await fetch(`/api/weekly-review?weekStart=${encodeURIComponent(weekStart)}`)
  if (!response.ok) throw new Error(`weekly review ${response.status}`)
  return WeeklyReviewSchema.parse(await response.json())
}

export function useWeeklyReview(weekStart: string) {
  return useQuery({
    queryKey: ['weekly-review', weekStart],
    queryFn: () => fetchWeeklyReview(weekStart),
  })
}
