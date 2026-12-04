import { useQuery } from '@tanstack/react-query'
import { readServerUrl, readSession } from './api'
import { StreakSummarySchema, type StreakSummary } from '../types'

// Same base-URL order as src/lib/api.ts: saved server, then VITE_API_BASE, then same origin.
function apiBase() {
  const saved = readServerUrl()
  if (saved) return saved
  const configured = import.meta.env.VITE_API_BASE
  if (configured) return String(configured).replace(/\/$/, '')
  return ''
}

/** GET /api/streaks: the signed-in user's current and best focus streak, counted in their time zone. */
export async function fetchStreaks(): Promise<StreakSummary> {
  const headers = new Headers()
  const session = readSession()
  if (session) headers.set('Authorization', `Bearer ${session.token}`)
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
  const response = await fetch(`${apiBase()}/api/streaks?tz=${encodeURIComponent(tz)}`, { headers })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return StreakSummarySchema.parse(await response.json())
}

export function useStreaks() {
  return useQuery({ queryKey: ['streaks'], queryFn: fetchStreaks })
}
