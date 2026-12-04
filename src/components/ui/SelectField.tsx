import { clsx } from 'clsx'
import type { ReactNode, SelectHTMLAttributes } from 'react'
import './tokens.css'
import './TextField.css'

export interface SelectFieldProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children' | 'size'> {
  /** Always needed: shown above the box, and read aloud when hidden. */
  label: string
  labelHidden?: boolean
  icon?: ReactNode
  options: ReadonlyArray<{ value: string; label: string }>
}

export function SelectField({ label, labelHidden = false, icon, options, className, ...rest }: SelectFieldProps) {
  return (
    <label className={clsx('ui-field', className)}>
      {!labelHidden && (
        <span className="ui-field__label">
          {icon}
          {label}
        </span>
      )}
      <span className="ui-field__box">
        <select aria-label={label} {...rest}>
          {options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </span>
    </label>
  )
}
