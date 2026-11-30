import { useCallback, useState } from 'react'
import { Dialog } from '../../components/ui'
import { useI18n } from '../../i18n'
import type { Habit } from '../../types'
import { HabitDetailBody } from './HabitDetail'
import { HabitListCard } from './HabitListCard'
import { HabitTable } from './HabitTable'
import { scheduleLabel } from './labels'
import { useOverlayFocus } from './useOverlayFocus'

export function OpenInModal({ habits, variant }: { habits: Habit[]; variant: string }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const close = useCallback(() => setOpenId(null), [])
  const open = habits.find((habit) => habit.id === openId)

  return (
    <div data-variant={variant}>
      <HabitListCard>
        <HabitTable habits={habits} openId={openId} onSelect={setOpenId} />
      </HabitListCard>
      {open && <HabitModal habit={open} onClose={close} />}
    </div>
  )
}

function HabitModal({ habit, onClose }: { habit: Habit; onClose: () => void }) {
  const { t } = useI18n()
  const focus = useOverlayFocus(onClose)

  return (
    <div role="dialog" aria-modal="true" aria-label={habit.name} {...focus}>
      <Dialog title={habit.name} closeLabel={t('common.close')} onClose={onClose}>
        <p className="habit-modal-schedule">{scheduleLabel(habit.scheduledDays, t)}</p>
        <HabitDetailBody habit={habit} />
      </Dialog>
    </div>
  )
}
