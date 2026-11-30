import { clsx } from 'clsx'
import type { InputHTMLAttributes, ReactNode } from 'react'
import './tokens.css'
import './TextField.css'

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Always needed: shown above the box, and read aloud when hidden. */
  label: string
  labelHidden?: boolean
  /** Small icon beside the visible label. */
  icon?: ReactNode
  /** Icon inside the box, before the text. */
  leading?: ReactNode
  /** Unit shown inside the box, after the value. */
  suffix?: string
  size?: 'md' | 'lg'
}

export function TextField({
  label,
  labelHidden = false,
  icon,
  leading,
  suffix,
  size = 'md',
  type = 'text',
  className,
  ...rest
}: TextFieldProps) {
  return (
    <label className={clsx('ui-field', `ui-field--${size}`, className)}>
      {!labelHidden && (
        <span className="ui-field__label">
          {icon}
          {label}
        </span>
      )}
      <span className="ui-field__box">
        {leading && <span className="ui-field__leading" aria-hidden="true">{leading}</span>}
        <input type={type} aria-label={label} {...rest} />
        {suffix && <em className="ui-field__suffix">{suffix}</em>}
      </span>
    </label>
  )
}
