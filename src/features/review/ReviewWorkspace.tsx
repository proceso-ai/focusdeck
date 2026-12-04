import { useMemo } from 'react'
import { CalendarX, CloudOff, Timer } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, EmptyState, StatCard } from '../../components/ui'
import { useAppStore } from '../../stores/appStore'
import { useI18n } from '../../i18n'
import { dateKeyToDate, formatDate, formatFocusDuration, formatWeekday } from '../../lib/utils'
import { lastWeekStartKey, useWeeklyReview } from '../../lib/weeklyReview'
import { useCalendarDayKey } from '../../lib/clock'
import './review.css'

export function ReviewWorkspace() {
  const { t, locale } = useI18n()
  const dayKey = useCalendarDayKey()
  const weekStart = useMemo(() => lastWeekStartKey(dateKeyToDate(dayKey) ?? new Date()), [dayKey])
  const review = useWeeklyReview(weekStart)
  const projects = useAppStore((s) => s.projects)
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects])

  const start = dateKeyToDate(weekStart)
  const end = review.data ? dateKeyToDate(review.data.weekEnd) : null

  return (
    <div className="workspace view-review" key={locale}>
      <header className="review-header">
        <h1 className="review-title">{t('review.title')}</h1>
        {start && end && (
          <p className="review-range tabular">
            {t('review.range', { start: formatDate(start), end: formatDate(end) })}
          </p>
        )}
      </header>

      {review.isPending && (
        <Card className="review-wide" aria-busy="true">
          <CardContent>
            <EmptyState variant="inline" title={t('review.loading')} />
          </CardContent>
        </Card>
      )}

      {review.isError && (
        <Card className="review-wide">
          <CardContent className="review-error">
            <EmptyState
              title={t('review.error.title')}
              hint={t('review.error.hint')}
              icon={<CloudOff size={40} strokeWidth={1.4} />}
            />
            <Button variant="primary" onClick={() => void review.refetch()}>
              {t('review.error.retry')}
            </Button>
          </CardContent>
        </Card>
      )}

      {review.data && (
        <>
          <Card className="review-tasks">
            <CardHeader title={t('review.tasks.title')} subtitle={t('review.tasks.subtitle')} />
            <CardContent className="review-tasks-body">
              {review.data.finishedTasks.length === 0 ? (
                <EmptyState
                  title={t('review.tasks.empty')}
                  hint={t('review.tasks.emptyHint')}
                  icon={<CalendarX size={40} strokeWidth={1.4} />}
                />
              ) : (
                <>
                  <p className="review-count tabular">
                    {review.data.finishedTasks.length === 1
                      ? t('review.tasks.totalOne')
                      : t('review.tasks.totalMany', { count: review.data.finishedTasks.length })}
                  </p>
                  <ul className="review-task-list">
                    {review.data.finishedTasks.map((task) => {
                      const project = projectById.get(task.projectId)
                      return (
                        <li key={task.id} className="review-task">
                          <span
                            className="review-task-dot"
                            style={project ? { background: project.color } : undefined}
                            aria-hidden="true"
                          />
                          <span className="review-task-title">{task.title}</span>
                          <span className="review-task-day">{formatWeekday(new Date(task.completedAt))}</span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
            </CardContent>
          </Card>

          <div className="review-focus">
            <StatCard
              tone="warning"
              title={t('review.focus.title')}
              total={formatFocusDuration(review.data.focusSeconds)}
              caption={review.data.focusSessionCount === 0
                ? t('review.focus.empty')
                : review.data.focusSessionCount === 1
                  ? t('review.focus.sessionsOne')
                  : t('review.focus.sessionsMany', { count: review.data.focusSessionCount })}
              icon={<Timer size={24} />}
            />
          </div>
        </>
      )}
    </div>
  )
}
