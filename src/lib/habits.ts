import { habitListSchema } from '../types'
import { readServerUrl, readSession } from './api'

export async function fetchHabits() {
  const base = readServerUrl() || String(import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')
  const token = readSession()?.token
  const response = await fetch(`${base}/api/habits`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return habitListSchema.parse(await response.json())
}
