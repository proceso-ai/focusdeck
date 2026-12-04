import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { IconButton } from './IconButton'
import './tokens.css'
import './Dialog.css'

export interface DialogProps {
  title: string
  closeLabel: string
  onClose: () => void
  /** Called when a submit button is pressed or Enter is hit in a field. */
  onSubmit?: () => void
  children: ReactNode
  /** Buttons at the bottom right, cancel first. */
  actions?: ReactNode
  /** A destructive button, kept apart at the bottom left. */
  dangerAction?: ReactNode
}

/**
 * Layout and backdrop only. A screen that opens it also registers it with
 * src/lib/overlayStack.ts so Escape and the Android back button close it.
 */
export function Dialog({ title, closeLabel, onClose, onSubmit, children, actions, dangerAction }: DialogProps) {
  return (
    <div className="ui-dialog-backdrop" onPointerDown={onClose}>
      <form
        className="ui-dialog"
        onPointerDown={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault()
          onSubmit?.()
        }}
      >
        <div className="ui-dialog__head">
          <div className="ui-dialog__title">{title}</div>
          <IconButton label={closeLabel} icon={<X size={18} />} onClick={onClose} />
        </div>
        {children}
        {(actions || dangerAction) && (
          <div className="ui-dialog__actions">
            {dangerAction}
            <div className="ui-dialog__actions-main">{actions}</div>
          </div>
        )}
      </form>
    </div>
  )
}
