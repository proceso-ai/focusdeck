import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import './tokens.css'
import './ToggleChip.css'

export interface ToggleChipProps {
  children: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
  /** chip: the whole pill lights up. checkbox: shows the box itself, for settings. */
  variant?: 'chip' | 'checkbox'
  icon?: ReactNode
}

export function ToggleChip({ children, checked, onChange, variant = 'chip', icon }: ToggleChipProps) {
  return (
    <label className={clsx('ui-toggle', `ui-toggle--${variant}`, checked && 'ui-toggle--on')}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      {icon}
      {children}
    </label>
  )
}
