import { useState } from 'react'
import type { Habit } from '../../types'
import { HabitDetailBody } from './HabitDetail'
import { HabitListCard } from './HabitListCard'
import { HabitTable } from './HabitTable'

export function OpenInRow({ habits, variant }: { habits: Habit[]; variant: string }) {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div data-variant={variant}>
      <HabitListCard>
        <HabitTable
          habits={habits}
          openId={openId}
          // A second click on the open habit closes it.
          onSelect={(id) => setOpenId((current) => (current === id ? null : id))}
          renderExpanded={(habit) => <HabitDetailBody habit={habit} />}
        />
      </HabitListCard>
    </div>
  )
}
