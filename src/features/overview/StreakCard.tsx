import { Flame } from 'lucide-react'
import { Button, Card, CardContent, CardHeader, EmptyState } from '../../components/ui'
import { useI18n } from '../../i18n'
import { useStreaks } from '../../lib/streaks'
import type { StreakSummary } from '../../types'
import './StreakCard.css'

interface StreakCardProps {
  onStartFocus: () => void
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
          <StreakNumbers summary={streaks.data} />
        )}
      </CardContent>
    </Card>
  )
}

function StreakNumbers({ summary }: { summary: StreakSummary }) {
  const { t } = useI18n()
  const unit = (count: number) => (count === 1 ? t('overview.streak.unit.one') : t('overview.streak.unit.other'))
  const status = !summary.todayCounted
    ? summary.currentStreak > 0
      ? t('overview.streak.status.pending')
      : t('overview.streak.status.restart')
    : summary.currentStreak === summary.bestStreak
      ? t('overview.streak.status.newBest')
      : t('overview.streak.status.counted')

  return (
    <>
      <dl className="streak-card__numbers">
        <div className="streak-card__stat streak-card__stat--current">
          <dt>{t('overview.streak.current')}</dt>
          <dd>
            <span className="streak-card__value tabular">{summary.currentStreak}</span>
            <span className="streak-card__unit">{unit(summary.currentStreak)}</span>
          </dd>
        </div>
        <div className="streak-card__stat">
          <dt>{t('overview.streak.best')}</dt>
          <dd>
            <span className="streak-card__value tabular">{summary.bestStreak}</span>
            <span className="streak-card__unit">{unit(summary.bestStreak)}</span>
          </dd>
        </div>
      </dl>
      <p className={`streak-card__status${summary.todayCounted ? ' is-counted' : ''}`}>
        <Flame size={16} aria-hidden />
        <span>{status}</span>
      </p>
    </>
  )
}
