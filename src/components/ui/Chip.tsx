import { clsx } from 'clsx'
import type { ButtonHTMLAttributes, CSSProperties } from 'react'
import './tokens.css'
import './Chip.css'

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** filter: narrows a list. legend: shows or hides a calendar. choice: picks one in a form. */
  variant?: 'filter' | 'legend' | 'choice'
  selected: boolean
  /** A project colour; draws the dot and tints the selected state. */
  color?: string
}

export function Chip({
  variant = 'filter',
  selected,
  color,
  type = 'button',
  className,
  style,
  ...rest
}: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={clsx('ui-chip', `ui-chip--${variant}`, color && 'ui-chip--dot', selected && 'ui-chip--selected', className)}
      style={color ? { ...style, ['--ui-chip-accent']: color } as CSSProperties : style}
      {...rest}
    />
  )
}
