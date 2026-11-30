import { z } from 'zod'

export type Priority = 'p1' | 'p2' | 'p3' | 'p4'

export interface SyncMeta {
  createdAt: number
  updatedAt: number
  deletedAt: number | null
}

export interface Project extends SyncMeta {
  id: string
  name: string
  color: string
}

export interface Tag extends SyncMeta {
  id: string
  name: string
}

export interface Task extends SyncMeta {
  id: string
  title: string
  projectId: string
  tagIds: string[]
  priority: Priority
  status: 'active' | 'completed' | 'deleted'
  dueAt: number | null
  estimatePomodoros: number
  actualFocusSeconds: number
  sortKey: number
}

export interface TimerProfile extends SyncMeta {
  id: string
  name: string
  focusSeconds: number
  shortBreakSeconds: number
  longBreakSeconds: number
  sessionsBeforeLongBreak: number
}

export type TimerPhase =
  | 'idle'
  | 'focus_running'
  | 'focus_paused'
  | 'short_break_running'
  | 'short_break_paused'
  | 'long_break_running'
  | 'long_break_paused'
export type TimerTransition =
  | 'focus_completed'
  | 'short_break_completed'
  | 'long_break_completed'
  | 'focus_skipped'
  | 'break_skipped'

export interface TimerState {
  profileId: string
  phase: TimerPhase
  remainingSeconds: number
  sessionCount: number
  taskId: string | null
  startedAt: number | null
  endsAt: number | null
  focusElapsedSeconds: number
  lastTransition: TimerTransition | null
  lastTransitionAt: number | null
}

export type ScheduleEventType = 'fixed' | 'task_block'
export type ScheduleRepeat = 'none' | 'weekly'

export interface ScheduleEvent extends SyncMeta {
  id: string
  title: string
  projectId: string
  taskId?: string
  date: string
  dayIndex: number // 0 = Monday
  startMinutes: number
  durationMinutes: number
  type: ScheduleEventType
  repeat?: ScheduleRepeat
}

export interface SyncCollections {
  tasks: Task[]
  projects: Project[]
  tags: Tag[]
  scheduleEvents: ScheduleEvent[]
  timerProfiles: TimerProfile[]
}

export interface LayoutState {
  showWeekend: boolean
  viewMode: ViewMode
  dayStartHour: number
  dayEndHour: number
}

export type ViewMode = 'overview' | 'tasks' | 'habits' | 'schedule' | 'timer'

// Proposed contract: GET /api/habits (faked in prototype mode until the server has it).
export const habitDaySchema = z.object({
  date: z.string(), // yyyy-MM-dd
  outcome: z.enum(['done', 'missed', 'open', 'off', 'paused']),
})

export const habitSchema = z.object({
  id: z.string(),
  name: z.string(),
  scheduledDays: z.array(z.number().int().min(0).max(6)), // 0 = Monday
  currentStreak: z.number().int().min(0), // scheduled days done in a row
  status: z.enum(['on_track', 'due_today', 'missed', 'paused']),
  lastDays: z.array(habitDaySchema), // 14 days, oldest first, ending today
})

export const habitListSchema = z.array(habitSchema)

export type HabitDay = z.infer<typeof habitDaySchema>
export type Habit = z.infer<typeof habitSchema>

export type PomodoroTheme = {
  focus: string
  break: string
  longBreak: string
}
