import { RotateCcw } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, EmptyState } from '../../components/ui'
import { useLastWeekReview } from '../../lib/weeklyReview'
import { formatDate, formatFocusDuration, formatWeekday } from '../../lib/utils'
import { useI18n } from '../../i18n'
import './review.css'

export function WeeklyReview() {
  const { t } = useI18n()
  const review = useLastWeekReview()

  if (review.isPending) {
    return (
      <div className="workspace view-review" aria-busy="true">
        <Card className="review-card">
          <CardContent>
            <EmptyState variant="inline" title={t('review.loading')} />
          </CardContent>
        </Card>
      </div>
    )
  }

  if (review.isError) {
    return (
      <div className="workspace view-review">
        <Card className="review-card" role="alert">
          <CardContent className="review-error">
            <EmptyState title={t('review.error.title')} hint={t('review.error.hint')} />
            <Button variant="ghost" size="sm" icon={<RotateCcw size={16} />} onClick={() => review.refetch()}>
              {t('review.error.retry')}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { finishedTasks, focusSeconds, weekStart, weekEnd } = review.data
  const range = { start: formatDate(new Date(weekStart)), end: formatDate(new Date(weekEnd)) }
  const count = finishedTasks.length

  return (
    <div className="workspace view-review">
      <Card className="review-card">
        <CardHeader title={t('review.tasks.title')} subtitle={t('review.tasks.subtitle', range)} />
        <CardContent className="review-body">
          {count === 0 ? (
            <EmptyState variant="inline" title={t('review.tasks.empty')} />
          ) : (
            <>
              <div className="review-total tabular">{count}</div>
              <div className="review-caption">
                {count === 1 ? t('review.tasks.countOne') : t('review.tasks.countMany', { count })}
              </div>
              <ul className="review-list">
                {finishedTasks.map((task) => (
                  <li key={task.id} className="review-list-item">
                    <span className="review-list-title">{task.title}</span>
                    <span className="review-list-day">{formatWeekday(new Date(task.completedAt))}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="review-card">
        <CardHeader title={t('review.focus.title')} subtitle={t('review.focus.subtitle', range)} />
        <CardContent className="review-body">
          {focusSeconds === 0 ? (
            <EmptyState variant="inline" title={t('review.focus.empty')} />
          ) : (
            <>
              <div className="review-total tabular">{formatFocusDuration(focusSeconds)}</div>
              <div className="review-caption">{t('review.focus.caption')}</div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
