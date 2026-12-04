import { clsx } from 'clsx'
import type { ReactNode } from 'react'
import './tokens.css'
import './SegmentedControl.css'

export interface SegmentedOption<Value extends string> {
  value: Value
  label: string
  icon?: ReactNode
  title?: string
}

export interface SegmentedControlProps<Value extends string> {
  /** Spoken name of the group. */
  label: string
  options: ReadonlyArray<SegmentedOption<Value>>
  value: Value
  onChange: (value: Value) => void
  /** tabs: page sections. toggle: a view switch. compact: a small setting. */
  variant?: 'tabs' | 'toggle' | 'compact'
}

export function SegmentedControl<Value extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'toggle',
}: SegmentedControlProps<Value>) {
  return (
    <div className={`ui-segmented ui-segmented--${variant}`} role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            className={clsx('ui-segmented__item', active && 'ui-segmented__item--active')}
            aria-pressed={active}
            title={option.title}
            onClick={() => onChange(option.value)}
          >
            {option.icon}
            <span>{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}
