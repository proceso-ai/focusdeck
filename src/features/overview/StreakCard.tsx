import { Flame } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, EmptyState } from '../../components/ui'
import { useI18n, type MessageKey } from '../../i18n'
import { useStreaks } from '../../lib/streaks'
import type { StreakSummary } from '../../types'
import './StreakCard.css'

interface StreakCardProps {
  onStartFocus: () => void
}

function statusKey(summary: StreakSummary): MessageKey {
  if (!summary.todayCounted) {
    return summary.currentStreak > 0 ? 'overview.streak.status.pending' : 'overview.streak.status.restart'
  }
  return summary.currentStreak === summary.bestStreak ? 'overview.streak.status.newBest' : 'overview.streak.status.counted'
}

function unitKey(count: number): MessageKey {
  return count === 1 ? 'overview.streak.unit.one' : 'overview.streak.unit.other'
}

export function StreakCard({ onStartFocus }: StreakCardProps) {
  const { t } = useI18n()
  const streaks = useStreaks()

  return (
    <Card className="streak-card" aria-busy={streaks.isPending}>
      <CardHeader
        title={t('overview.streak.title')}
        subtitle={t('overview.streak.subtitle')}
        action={
          <Button variant="ghost" size="sm" onClick={onStartFocus}>
            {t('overview.action.startFocus')}
          </Button>
        }
      />
      <CardContent>
        {streaks.isPending ? (
          <p className="streak-card__note" role="status">{t('overview.streak.loading')}</p>
        ) : streaks.isError ? (
          <div className="streak-card__error" role="alert">
            <p className="streak-card__note">{t('overview.streak.error')}</p>
            <Button variant="ghost" size="sm" onClick={() => void streaks.refetch()}>
              {t('overview.streak.retry')}
            </Button>
          </div>
        ) : streaks.data.bestStreak === 0 ? (
          <EmptyState
            title={t('overview.streak.empty.title')}
            hint={t('overview.streak.empty.hint')}
            icon={<Flame size={24} aria-hidden />}
          />
        ) : (
          <>
            <dl className="streak-card__numbers">
              <div className="streak-card__stat streak-card__stat--current">
                <dt>{t('overview.streak.current')}</dt>
                <dd>
                  <span className="streak-card__value tabular">{streaks.data.currentStreak}</span>
                  <span className="streak-card__unit">{t(unitKey(streaks.data.currentStreak))}</span>
                </dd>
              </div>
              <div className="streak-card__stat">
                <dt>{t('overview.streak.best')}</dt>
                <dd>
                  <span className="streak-card__value tabular">{streaks.data.bestStreak}</span>
                  <span className="streak-card__unit">{t(unitKey(streaks.data.bestStreak))}</span>
                </dd>
              </div>
            </dl>
            <p className={`streak-card__status${streaks.data.todayCounted ? ' is-counted' : ''}`}>
              <Flame size={16} aria-hidden />
              <span>{t(statusKey(streaks.data))}</span>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
