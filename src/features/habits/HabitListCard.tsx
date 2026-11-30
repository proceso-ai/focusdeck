import type { ReactNode } from 'react'
import { Card, CardContent, CardHeader } from '../../components/ui'
import { useI18n } from '../../i18n'

export function HabitListCard({ children }: { children: ReactNode }) {
  const { t } = useI18n()

  return (
    <Card>
      <CardHeader title={t('habits.title')} subtitle={t('habits.subtitle')} />
      <CardContent>{children}</CardContent>
    </Card>
  )
}
