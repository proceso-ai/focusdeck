import { X } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Card, CardContent, CardHeader, IconButton } from '../../components/ui'
import { useI18n } from '../../i18n'
import type { Habit } from '../../types'
import { HabitDetailBody } from './HabitDetail'
import { HabitListCard } from './HabitListCard'
import { HabitTable } from './HabitTable'
import { scheduleLabel } from './labels'
import { useOverlayFocus } from './useOverlayFocus'

export function OpenInDrawer({ habits, variant }: { habits: Habit[]; variant: string }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const close = useCallback(() => setOpenId(null), [])
  const open = habits.find((habit) => habit.id === openId)

  return (
    <div data-variant={variant}>
      <HabitListCard>
        <HabitTable habits={habits} openId={openId} onSelect={setOpenId} />
      </HabitListCard>
      {open && <HabitDrawer habit={open} onClose={close} />}
    </div>
  )
}

function HabitDrawer({ habit, onClose }: { habit: Habit; onClose: () => void }) {
  const { t } = useI18n()
  const focus = useOverlayFocus(onClose)

  return (
    <div className="habit-drawer-backdrop" onPointerDown={onClose} {...focus}>
      <Card
        className="habit-drawer"
        role="dialog"
        aria-modal="true"
        aria-label={habit.name}
        onPointerDown={(event) => event.stopPropagation()}
      >
        <CardHeader
          title={habit.name}
          subtitle={scheduleLabel(habit.scheduledDays, t)}
          action={<IconButton label={t('common.close')} icon={<X size={18} />} onClick={onClose} />}
        />
        <CardContent>
          <HabitDetailBody habit={habit} />
        </CardContent>
      </Card>
    </div>
  )
}
