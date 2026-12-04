import './tokens.css'
import './ProgressBar.css'

export interface ProgressBarProps {
  /** Percentage, 0 to 100. */
  value: number
  /** Spoken description, such as "40% done". */
  label: string
  /** solid: overall completion. gradient: comparing items in a ranked list. */
  variant?: 'solid' | 'gradient'
}

export function ProgressBar({ value, label, variant = 'solid' }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, value))
  return (
    <div
      className={`ui-progress ui-progress--${variant}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="ui-progress__fill" style={{ width: `${percent}%` }} />
    </div>
  )
}
