import { useQuery } from '@tanstack/react-query'
import { WeeklyReviewSchema, type WeeklyReview } from '../types'

/** Last week's review. The endpoint is proposed and faked in prototype mode. */
export async function fetchLastWeekReview(): Promise<WeeklyReview> {
  const response = await fetch('/api/reviews/weekly?week=last')
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return WeeklyReviewSchema.parse(await response.json())
}

export function useLastWeekReview() {
  return useQuery({ queryKey: ['weekly-review', 'last'], queryFn: fetchLastWeekReview })
}
